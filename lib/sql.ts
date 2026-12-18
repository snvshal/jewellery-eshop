import { getNeonSql } from "@/lib/postgres";

export type SqlParam = string | number | boolean | null;

export function nowUtcTimestamp(): string {
  return new Date().toISOString().slice(0, 19).replace("T", " ");
}

function toPgSql(query: string): string {
  let idx = 0;
  return query.replace(/\?/g, () => `$${++idx}`);
}

export async function sqlAll<T extends Record<string, unknown>>(
  query: string,
  params: SqlParam[] = []
): Promise<T[]> {
  const sql = await getNeonSql();
  const rows = (await sql.query(toPgSql(query), params)) as T[];
  return rows.map((r) => ({ ...r }));
}

export async function sqlOne<T extends Record<string, unknown>>(
  query: string,
  params: SqlParam[] = []
): Promise<T | null> {
  const sql = await getNeonSql();
  const rows = (await sql.query(toPgSql(query), params)) as T[];
  return rows[0] ? { ...rows[0] } : null;
}

export async function sqlExecute(
  query: string,
  params: SqlParam[] = []
): Promise<void> {
  const sql = await getNeonSql();
  await sql.query(toPgSql(query), params);
}

export async function sqlBatch(
  statements: Array<{ query: string; params: SqlParam[] }>
): Promise<void> {
  if (statements.length === 0) return;

  const sql = await getNeonSql();
  await sql.transaction(
    statements.map((s) => sql.query(toPgSql(s.query), s.params))
  );
}
