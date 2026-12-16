import z from "zod"

export const workspaceNameSchema = z
  .string()
  .trim()
  .min(1, "Workspace name is required")

export const workspaceIdSchema = z
  .number()
  .int()
  .positive("Invalid workspace id")

export const workspaceSelectSchema = z.object({
  id: workspaceIdSchema,
  name: z.string(),
})

export const workspaceInsertSchema = z.object({
  name: workspaceNameSchema,
})

export const workspaceIdInsertSchema = z.object({
  id: workspaceIdSchema,
})

export const workspaceUpdateSchema = z.object({
  name: workspaceNameSchema
})

export type WorkspaceInput = z.input<typeof workspaceInsertSchema>
export type WorkspaceUpdateInput = z.input<typeof workspaceUpdateSchema>
export type Workspace = z.output<typeof workspaceSelectSchema>
