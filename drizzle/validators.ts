import z from "zod"

export const schemaValidator = <T>(schema: z.ZodType<T>, data: unknown) => {
  const result = schema.safeParse(data)

  if (!result.success) {
      throw new Error(
        result.error.issues.map(issue => issue.message).join(", ")
      )
    }

  return result.data
}

export const emailSchema = z.email()
