
import "server-only"

import type { WorkspaceRepository } from "@/app/models/workspace/workspace.repository"
import {
  Workspace,
  WorkspaceInput,
  workspaceInsertSchema,
  WorkspaceUpdateInput,
  workspaceUpdateSchema,
} from "@/drizzle/schemas/workspaces"
import { schemaValidator } from "@/drizzle/validators"
import {
  WorkspaceCodes,
  WorkspaceResult,
} from "@/app/models/workspace/workspace.codes"
import { getPostgresError } from "@/lib/database-errors"

const mapDatabaseError = (error: unknown): WorkspaceCodes => {
  const pgError = getPostgresError(error)

  if (
    pgError.code === "23505" &&
    pgError.constraint === "workspaces_name_key"
  ) {
    return WorkspaceCodes.NAME_TAKEN
  }

  return WorkspaceCodes.DATABASE_ERROR
}

export const createWorkspaceService = (
  workspaceRepository: WorkspaceRepository
) => {
  const getAll = async (): Promise<WorkspaceResult<Workspace[]>> => {
    try {
      const data = await workspaceRepository.getAll()

      return { ok: true, data }
    } catch {
      return { ok: false, code: WorkspaceCodes.DATABASE_ERROR }
    }
  }

  const getById = async (
    id: number
  ): Promise<WorkspaceResult<Workspace>> => {
    try {
      const workspace = await workspaceRepository.getById(id)

      if (!workspace) {
        return { ok: false, code: WorkspaceCodes.NOT_FOUND }
      }

      return { ok: true, data: workspace }
    } catch {
      return { ok: false, code: WorkspaceCodes.DATABASE_ERROR }
    }
  }

  const create = async (
    workspace: WorkspaceInput
  ): Promise<WorkspaceResult<Workspace>> => {
    const parsed = schemaValidator(workspaceInsertSchema, workspace)

    if (!parsed.ok) {
      return {
        ok: false,
        code: WorkspaceCodes.VALIDATION_ERROR,
        errors: parsed.errors,
      }
    }

    try {
      const data = await workspaceRepository.create(parsed.data)

      if (!data) {
        return { ok: false, code: WorkspaceCodes.CREATION_ERROR }
      }

      return { ok: true, data }
    } catch (error) {
      return {
        ok: false,
        code: mapDatabaseError(error),
      }
    }
  }

  const update = async (
    id: number,
    workspace: WorkspaceUpdateInput
  ): Promise<WorkspaceResult<Workspace>> => {
    const parsed = schemaValidator(workspaceUpdateSchema, workspace, WorkspaceCodes.VALIDATION_ERROR)

    if (!parsed.ok) return parsed

    try {
      const data = await workspaceRepository.update(id, parsed.data)

      if (!data) {
        return { ok: false, code: WorkspaceCodes.NOT_FOUND }
      }

      return { ok: true, data }
    } catch (error) {
      return {
        ok: false,
        code: mapDatabaseError(error),
      }
    }
  }

  const deleteWorkspace = async (
    id: number
  ): Promise<WorkspaceResult<void>> => {
    try {
      const deleted = await workspaceRepository.delete(id)

      if (!deleted) {
        return { ok: false, code: WorkspaceCodes.NOT_FOUND }
      }

      return { ok: true, data: undefined }
    } catch {
      return { ok: false, code: WorkspaceCodes.DATABASE_ERROR }
    }
  }

  return {
    getAll,
    getById,
    create,
    update,
    delete: deleteWorkspace,
  }
}
