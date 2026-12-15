import { integer, pgTable, text } from "drizzle-orm/pg-core";
import { createUpdateSchema } from "drizzle-orm/zod";
import { createInsertSchema } from "drizzle-orm/zod";
import { createSelectSchema } from "drizzle-orm/zod";
import z from "zod";

export const workspacesTable = pgTable("workspaces", {
  id: integer().primaryKey().generatedAlwaysAsIdentity(),
  name: text().notNull().unique()
})

export const workspaceSelectSchema = createSelectSchema(workspacesTable)
export const workspaceInsertSchema = createInsertSchema(workspacesTable, {
  name: (schema) => schema.trim().min(1, "Workspace name is required")
})
export const workspaceUpdateSchema = createUpdateSchema(workspacesTable,{
  name: (schema) => schema.trim().min(1, "Workspace name is required")
})

export type WorkspaceInput = z.input<typeof workspaceInsertSchema>
export type WorkspaceUpdateInput = z.input<typeof workspaceUpdateSchema>
export type Workspace = z.output<typeof workspaceSelectSchema>
