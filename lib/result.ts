import type { Codes } from "@/lib/codes"

export type Result<T, E extends string = Codes> =
  | { ok: true; data: T }
  | { ok: false; code: E; errors?: SchemaIssues[] }

export type SchemaIssues = {
  path: string
  message: string
}
