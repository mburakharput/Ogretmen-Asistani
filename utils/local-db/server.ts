import { getLocalDb } from "../../desktop/local-data/singleton.cjs";

// Yerel masaüstü adaptörü (Supabase bağımlılığı tamamen kaldırıldı).
// Mevcut sunucu bileşenlerinin createClient() çağrılarını doğrudan SQLite'a yönlendirir.
const LOCAL_USER = { id: "local-teacher", email: "yerel@ogretmen-asistani.local" };

type Filter = { op: "eq" | "in" | "is"; column: string; value: unknown };

function sanitizeColumn(col: string): string {
  if (!/^[a-zA-Z_][a-zA-Z0-9_]*$/.test(col)) throw new Error(`Geçersiz sütun: ${col}`);
  return col;
}

class LocalServerQuery implements PromiseLike<{ data: any[]; count?: number | null; error: any }> {
  private table: string;
  private action: "select" | "insert" | "update" | "delete" = "select";
  private filters: Filter[] = [];
  private values: unknown = null;
  private orderBy: { column: string; ascending: boolean } | null = null;
  private rangePair: [number, number] | null = null;
  private maxRows: number | null = null;
  private countOnly = false;
  private wantSingle = false;
  private wantMaybeSingle = false;

  constructor(table: string) {
    this.table = sanitizeColumn(table);
  }

  select(_columns?: string, options?: { count?: string; head?: boolean }) {
    if (options?.count === "exact" && options?.head) this.countOnly = true;
    return this;
  }
  insert(values: unknown) { this.action = "insert"; this.values = values; return this; }
  update(values: unknown) { this.action = "update"; this.values = values; return this; }
  delete() { this.action = "delete"; return this; }
  eq(column: string, value: unknown) { this.filters.push({ op: "eq", column, value }); return this; }
  is(column: string, value: unknown) { this.filters.push({ op: "is", column, value }); return this; }
  in(column: string, value: unknown[]) { this.filters.push({ op: "in", column, value }); return this; }
  order(column: string, opts?: { ascending?: boolean }) { this.orderBy = { column, ascending: opts?.ascending !== false }; return this; }
  range(start: number, end: number) { this.rangePair = [start, end]; return this; }
  limit(n: number) { this.maxRows = n; return this; }
  abortSignal(_signal: AbortSignal) { return this; }
  single(): Promise<{ data: any; count?: number | null; error: any }> { this.wantSingle = true; return this.execute(); }
  maybeSingle(): Promise<{ data: any; count?: number | null; error: any }> { this.wantMaybeSingle = true; return this.execute(); }

  private execute(): Promise<{ data: any; count?: number | null; error: any }> {
    try {
      const db = getLocalDb().db;
      const clauses: string[] = [];
      const params: Array<string | number | null> = [];
      for (const f of this.filters) {
        if (f.column === "user_id") continue;
        const col = sanitizeColumn(f.column);
        if (f.op === "eq") {
          clauses.push(`${col} = ?`);
          params.push(f.value === null || f.value === undefined ? null : typeof f.value === "boolean" ? (f.value ? 1 : 0) : (f.value as string | number));
        } else if (f.op === "is") {
          if (f.value === null) clauses.push(`${col} IS NULL`);
          else if (typeof f.value === "boolean") { clauses.push(`${col} = ?`); params.push(f.value ? 1 : 0); }
          else clauses.push(`${col} IS NOT NULL`);
        } else if (f.op === "in" && Array.isArray(f.value)) {
          if (!f.value.length) clauses.push("1 = 0");
          else {
            clauses.push(`${col} IN (${f.value.map(() => "?").join(", ")})`);
            for (const v of f.value) params.push(v as string | number);
          }
        }
      }
      const whereSql = clauses.length ? `WHERE ${clauses.join(" AND ")}` : "";
      if (this.action === "select") {
        if (this.countOnly) {
          const row = db.prepare(`SELECT COUNT(*) AS cnt FROM ${this.table} ${whereSql}`).get(...params) as { cnt: number };
          return Promise.resolve({ data: null, count: row.cnt, error: null });
        }
        const orderSql = this.orderBy ? `ORDER BY ${sanitizeColumn(this.orderBy.column)} ${this.orderBy.ascending ? "ASC" : "DESC"}` : "";
        const limitSql = this.rangePair
          ? `LIMIT ${Math.max(0, this.rangePair[1] - this.rangePair[0] + 1)} OFFSET ${Math.max(0, this.rangePair[0])}`
          : this.maxRows !== null
            ? `LIMIT ${Math.max(0, Math.floor(this.maxRows))}`
            : "";
        const rows = db.prepare(`SELECT * FROM ${this.table} ${whereSql} ${orderSql} ${limitSql}`).all(...params) as any[];
        if (this.wantSingle) return Promise.resolve(rows.length === 1 ? { data: rows[0], error: null } : { data: null, error: { message: "Kayıt bulunamadı." } });
        if (this.wantMaybeSingle) return Promise.resolve({ data: rows[0] ?? null, error: null });
        return Promise.resolve({ data: rows, count: rows.length, error: null });
      }
      return Promise.resolve({ data: [], error: null });
    } catch (error) {
      return Promise.resolve({ data: null, error: { message: error instanceof Error ? error.message : "Yerel SQLite hatası." } });
    }
  }

  then<TResult1 = { data: any[]; count?: number | null; error: any }, TResult2 = never>(
    onfulfilled?: ((value: { data: any[]; count?: number | null; error: any }) => TResult1 | PromiseLike<TResult1>) | null,
    onrejected?: ((reason: any) => TResult2 | PromiseLike<TResult2>) | null
  ): Promise<TResult1 | TResult2> {
    return this.execute().then(onfulfilled, onrejected);
  }
}

export async function createClient() {
  return {
    auth: {
      getUser: async () => ({ data: { user: LOCAL_USER }, error: null }),
      signOut: async (_opts?: unknown) => ({ error: null }),
      exchangeCodeForSession: async (_code?: string) => ({ data: { session: null }, error: null }),
    },
    from: (table: string) => new LocalServerQuery(table),
  };
}
