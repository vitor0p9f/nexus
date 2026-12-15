type PostgresError = {
  code?: string,
  constraint?: string
}

export const getPostgresError = (error: unknown): PostgresError => {
  if (typeof error != "object" || error === null) return {}

  const cause = "cause" in error ? error.cause : undefined

  if (typeof cause !== "object" || cause === null) return {}

  return {
    code: "code" in cause && typeof cause.code === "string" ? cause.code : undefined,
    constraint: "constraint" in cause && typeof cause.constraint === "string" ? cause.constraint : undefined
  }
}
