// Yerel masaüstü istemci adaptörü (Supabase bağımlılığı tamamen kaldırıldı).
// Tüm sorgular /api/yerel-veri üzerinden doğrudan yerel SQLite veritabanına gider.
const LOCAL_USER = { id: "local-teacher", email: "yerel@ogretmen-asistani.local" };

type Filter = { op: "eq" | "in" | "is"; column: string; value: unknown };

class LocalBrowserQuery implements PromiseLike<{ data: any[]; count?: number | null; error: any }> {
  private table: string;
  private action: "select" | "insert" | "update" | "delete" = "select";
  private columns?: string;
  private filters: Filter[] = [];
  private values: unknown = null;
  private orderBy: { column: string; ascending: boolean } | null = null;
  private rangePair: [number, number] | null = null;
  private maxRows: number | null = null;
  private countOnly = false;
  private wantSingle = false;
  private wantMaybeSingle = false;

  constructor(table: string) {
    this.table = table;
  }

  select(columns?: string, options?: { count?: string; head?: boolean }) {
    this.columns = columns;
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

  private async execute(): Promise<{ data: any; count?: number | null; error: any }> {
    try {
      const response = await fetch("/api/yerel-veri", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          table: this.table,
          action: this.action,
          columns: this.columns,
          filters: this.filters,
          values: this.values,
          orderBy: this.orderBy ?? undefined,
          range: this.rangePair ?? undefined,
          limit: this.maxRows ?? undefined,
          countOnly: this.countOnly,
          single: this.wantSingle,
          maybeSingle: this.wantMaybeSingle,
        }),
      });
      return await response.json();
    } catch (error) {
      return { data: null, error: { message: error instanceof Error ? error.message : "Yerel veriye ulaşılamadı." } };
    }
  }

  then<TResult1 = { data: any[]; count?: number | null; error: any }, TResult2 = never>(
    onfulfilled?: ((value: { data: any[]; count?: number | null; error: any }) => TResult1 | PromiseLike<TResult1>) | null,
    onrejected?: ((reason: any) => TResult2 | PromiseLike<TResult2>) | null
  ): Promise<TResult1 | TResult2> {
    return this.execute().then(onfulfilled, onrejected);
  }
}

export function createClient() {
  return {
    auth: {
      getUser: async () => ({ data: { user: LOCAL_USER }, error: null }),
      signOut: async (_opts?: unknown) => ({ error: null }),
      signInWithPassword: async (_creds?: unknown) => ({ data: { user: LOCAL_USER, session: null }, error: null }),
      resetPasswordForEmail: async (_email?: string, _opts?: unknown) => ({ error: null }),
      updateUser: async (_attrs?: unknown) => ({ data: { user: LOCAL_USER }, error: null }),
      exchangeCodeForSession: async (_code?: string) => ({ data: { session: null }, error: null }),
    },
    from: (table: string) => new LocalBrowserQuery(table),
  };
}
