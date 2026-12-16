import { Codes } from "@/lib/codes"
import type { Result } from "@/lib/result"
import z from "zod"

export const schemaValidator = <T>(
  schema: z.ZodType<T>,
  data: unknown
): Result<T, Codes> => {
  const result = schema.safeParse(data)

  if (!result.success) {
    return {
      ok: false,
      code: Codes.VALIDATION_ERROR,
      errors: result.error.issues.map((issue) => ({
        path: issue.path.join("."),
        message: issue.message,
      })),
    }
  }

  return { ok: true, data: result.data }
}
