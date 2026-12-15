export type Result<T, E extends string> =
  | { ok: true; data: T }
  | { ok: false; code: E; errors?: SchemaIssues[] }

export type SchemaIssues = {
  path: string
  message: string
}
