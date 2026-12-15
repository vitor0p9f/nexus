import { Result } from "@/lib/result"
import z from "zod"

export const schemaValidator = <T, E extends string = "VALIDATION_ERROR">(
  schema: z.ZodType<T>,
  data: unknown,
  validationCode: E = "VALIDATION_ERROR" as E
): Result<T, E> => {
  const result = schema.safeParse(data)

  if (!result.success) {
    return {
      ok: false,
      code: validationCode,
      errors: result.error.issues.map((issue) => ({
        path: issue.path.join("."),
        message: issue.message,
      })),
    }
  }

  return { ok: true, data: result.data }
}

export const emailSchema = z.email()
