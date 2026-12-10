import { pgTable, integer, text, pgEnum } from "drizzle-orm/pg-core";
import { createInsertSchema, createSelectSchema, createUpdateSchema } from "drizzle-orm/zod";
import * as z from "zod";

const UFS = [
  'AC', 'AL', 'AP', 'AM', 'BA', 'CE', 'DF', 'ES', 'GO',
  'MA', 'MT', 'MS', 'MG', 'PA', 'PB', 'PR', 'PE', 'PI',
  'RJ', 'RN', 'RS', 'RO', 'RR', 'SC', 'SP', 'SE', 'TO',
] as const

export const stateEnum = pgEnum("state", UFS)

export const usersTable = pgTable("users", {
  id: integer().primaryKey().generatedAlwaysAsIdentity(),
  name: text().notNull(),
  email: text().notNull().unique(),
  phone: text().notNull(),
  city: text().notNull(),
  state: stateEnum().notNull()
})

export const userInsertSchema = createInsertSchema(usersTable, {
  email: () => z.email({
    error: "Invalid e-mail format"
  }),
  phone: () => z.e164({
    error: "Invalid phone format"
  })
})

export const userSelectSchema = createSelectSchema(usersTable)

export const userUpdateSchema = createUpdateSchema(usersTable)

export type UserInput = z.input<typeof userInsertSchema>

export type UserUpdateInput = z.input<typeof userUpdateSchema>

export type User = z.output<typeof userSelectSchema>
