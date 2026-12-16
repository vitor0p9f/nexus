import "server-only"
import { workspacesTable } from "@/drizzle/schemas/workspaces"
import { Workspace, WorkspaceInput, WorkspaceUpdateInput } from "@/lib/schemas/workspaces"
import { eq } from "drizzle-orm"
import { NodePgDatabase } from "drizzle-orm/node-postgres"

export const createWorkspaceRepository = (databaseConnection: NodePgDatabase) => {
  const getAll = async(): Promise<Workspace[]> => {
    return await databaseConnection
      .select()
      .from(workspacesTable)
  }

  const getById = async (id: number): Promise<Workspace | undefined> => {
    const [workspace] = await databaseConnection
      .select()
      .from(workspacesTable)
      .where(eq(workspacesTable.id, id))
      .limit(1)

    return workspace
  }

  const create = async (workspace: WorkspaceInput): Promise<Workspace> => {
    const [created] = await databaseConnection
      .insert(workspacesTable)
      .values(workspace)
      .returning()

    if (!created) {
      throw new Error("Workspace insert did not return a row")
    }

    return created
  }

  const update = async (id: number, updatedWorkspace: WorkspaceUpdateInput): Promise<Workspace | undefined> => {
    const [updated] = await databaseConnection
      .update(workspacesTable)
      .set(updatedWorkspace)
      .where(eq(workspacesTable.id, id))
      .returning()

    return updated
  }

  const deleteWorkspace = async (id: number): Promise<boolean> => {
    const deleted = await databaseConnection
      .delete(workspacesTable)
      .where(eq(workspacesTable.id, id))
      .returning({ id: workspacesTable.id })

    return deleted.length > 0
  }

  return {
    getAll,
    getById,
    create,
    update,
    delete: deleteWorkspace,
  }
}

export type WorkspaceRepository = ReturnType<typeof createWorkspaceRepository>
