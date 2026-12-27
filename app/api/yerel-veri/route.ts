import { NextResponse } from "next/server";
import { randomUUID } from "node:crypto";
import { isSameLocalOrigin } from "../local-origin";
import { getLocalDb } from "../../../desktop/local-data/singleton.cjs";

export const runtime = "nodejs";
const ALLOWED_TABLES = new Set([
  "students",
  "class_books",
  "student_books",
  "document_teachers",
  "meeting_templates",
  "account_preferences",
  "exam_account_store",
  "account_files",
]);

const json = (body: unknown, status = 200) =>
  NextResponse.json(body, { status, headers: { "Cache-Control": "no-store, private" } });

type Filter = { op: "eq" | "in" | "is"; column: string; value: unknown };
type QueryPayload = {
  table: string;
  action: "select" | "insert" | "update" | "delete";
  columns?: string;
  filters?: Filter[];
  values?: Record<string, unknown> | Array<Record<string, unknown>>;
  orderBy?: { column: string; ascending?: boolean };
  range?: [number, number];
  limit?: number;
  countOnly?: boolean;
  single?: boolean;
  maybeSingle?: boolean;
};

function sanitizeColumn(col: string): string {
  if (!/^[a-zA-Z_][a-zA-Z0-9_]*$/.test(col)) {
    throw new Error(`Geçersiz sütun adı: ${col}`);
  }
  return col;
}

function buildWhere(filters: Filter[] = []) {
  const clauses: string[] = [];
  const params: Array<string | number | null> = [];
  for (const f of filters) {
    // Tek yerel profilde user_id filtresine gerek yok
    if (f.column === "user_id") continue;
    const col = sanitizeColumn(f.column);
    if (f.op === "eq") {
      clauses.push(`${col} = ?`);
      params.push(f.value === null || f.value === undefined ? null : typeof f.value === "boolean" ? (f.value ? 1 : 0) : (f.value as string | number));
    } else if (f.op === "is") {
      if (f.value === null) {
        clauses.push(`${col} IS NULL`);
      } else if (f.value === true || f.value === false) {
        clauses.push(`${col} = ?`);
        params.push(f.value ? 1 : 0);
      } else {
        clauses.push(`${col} IS NOT NULL`);
      }
    } else if (f.op === "in" && Array.isArray(f.value)) {
      if (f.value.length === 0) {
        clauses.push("1 = 0");
      } else {
        clauses.push(`${col} IN (${f.value.map(() => "?").join(", ")})`);
        for (const v of f.value) params.push(v as string | number);
      }
    }
  }
  return {
    sql: clauses.length ? `WHERE ${clauses.join(" AND ")}` : "",
    params,
  };
}

export async function POST(request: Request) {
  try {
    if (!isSameLocalOrigin(request)) {
      return json({ data: null, error: { message: "Geçersiz istek." } }, 403);
    }
    const body = (await request.json()) as QueryPayload;
    if (!ALLOWED_TABLES.has(body.table)) {
      return json({ data: null, error: { message: `İzin verilmeyen tablo: ${body.table}` } }, 400);
    }
    const db = getLocalDb().db;
    const { sql: whereSql, params: whereParams } = buildWhere(body.filters);

    if (body.action === "select") {
      if (body.countOnly) {
        const row = db.prepare(`SELECT COUNT(*) AS cnt FROM ${body.table} ${whereSql}`).get(...whereParams) as { cnt: number };
        return json({ data: null, count: row.cnt, error: null });
      }
      const orderSql = body.orderBy
        ? `ORDER BY ${sanitizeColumn(body.orderBy.column)} ${body.orderBy.ascending === false ? "DESC" : "ASC"}`
        : "";
      let limitSql = "";
      if (body.range) {
        const [start, end] = body.range;
        const count = Math.max(0, end - start + 1);
        limitSql = `LIMIT ${count} OFFSET ${Math.max(0, start)}`;
      } else if (typeof body.limit === "number") {
        limitSql = `LIMIT ${Math.max(0, Math.floor(body.limit))}`;
      }
      const rows = db.prepare(`SELECT * FROM ${body.table} ${whereSql} ${orderSql} ${limitSql}`).all(...whereParams) as Record<string, unknown>[];
      const parsed = rows.map((row) => {
        if ((body.table === "account_preferences" || body.table === "exam_account_store" || body.table === "meeting_templates") && typeof row.payload === "string") {
          try {
            return { ...row, payload: JSON.parse(row.payload) };
          } catch {
            return row;
          }
        }
        return row;
      });
      if (body.single) {
        if (parsed.length !== 1) return json({ data: null, error: { message: "Kayıt bulunamadı." } });
        return json({ data: parsed[0], error: null });
      }
      if (body.maybeSingle) {
        return json({ data: parsed[0] ?? null, error: null });
      }
      return json({ data: parsed, count: parsed.length, error: null });
    }

    if (body.action === "insert") {
      const items = Array.isArray(body.values) ? body.values : [body.values || {}];
      const inserted: Record<string, unknown>[] = [];
      getLocalDb().withTransaction(() => {
        for (const item of items) {
          const record: Record<string, unknown> = { ...item };
          delete record.user_id;
          if (!record.id && body.table !== "account_preferences" && body.table !== "exam_account_store") {
            record.id = randomUUID();
          }
          if (record.payload !== undefined && typeof record.payload !== "string") {
            record.payload = JSON.stringify(record.payload);
          }
          const cols = Object.keys(record).map(sanitizeColumn);
          const vals = cols.map((c) => {
            const v = record[c];
            if (typeof v === "boolean") return v ? 1 : 0;
            return v === undefined ? null : v;
          });
          db.prepare(`INSERT INTO ${body.table} (${cols.join(", ")}) VALUES (${cols.map(() => "?").join(", ")})`).run(...vals);
          inserted.push(record);
        }
      });
      return json({ data: body.single ? inserted[0] ?? null : inserted, error: null });
    }

    if (body.action === "update") {
      const patch: Record<string, unknown> = { ...(Array.isArray(body.values) ? body.values[0] : body.values || {}) };
      delete patch.user_id;
      if (patch.payload !== undefined && typeof patch.payload !== "string") {
        patch.payload = JSON.stringify(patch.payload);
      }
      const cols = Object.keys(patch).map(sanitizeColumn);
      if (!cols.length) return json({ data: [], error: null });
      const setSql = cols.map((c) => `${c} = ?`).join(", ");
      const setVals = cols.map((c) => {
        const v = patch[c];
        if (typeof v === "boolean") return v ? 1 : 0;
        return v === undefined ? null : v;
      });
      const matching = db.prepare(`SELECT id FROM ${body.table} ${whereSql}`).all(...whereParams) as Array<{ id?: string }>;
      db.prepare(`UPDATE ${body.table} SET ${setSql} ${whereSql}`).run(...setVals, ...whereParams);
      return json({ data: matching, error: null });
    }

    if (body.action === "delete") {
      const matching = db.prepare(`SELECT id FROM ${body.table} ${whereSql}`).all(...whereParams) as Array<{ id?: string }>;
      db.prepare(`DELETE FROM ${body.table} ${whereSql}`).run(...whereParams);
      return json({ data: matching, error: null });
    }

    return json({ data: null, error: { message: "Geçersiz işlem." } }, 400);
  } catch (error) {
    return json({ data: null, error: { message: error instanceof Error ? error.message : "Yerel veritabanı hatası." } }, 500);
  }
}
