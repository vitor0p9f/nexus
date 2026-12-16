
import "server-only"

import type { WorkspaceRepository } from "@/app/models/workspace/workspace.repository"
import {
  Workspace,
  workspaceIdInsertSchema,
  WorkspaceInput,
  workspaceInsertSchema,
  WorkspaceUpdateInput,
  workspaceUpdateSchema,
} from "@/lib/schemas/workspaces"
import { getPostgresError } from "@/lib/database-errors"
import { Codes } from "@/lib/codes"
import type { Result } from "@/lib/result"
import { schemaValidator } from "@/lib/schemas/validator"

const logDatabaseError = (error: unknown) => {
  console.error("[workspace] database error", error)
}

const mapDatabaseError = (error: unknown): Codes => {
  logDatabaseError(error)

  const pgError = getPostgresError(error)

  if (pgError.code === "23505") {
    return Codes.CONFLICT
  }

  return Codes.DATABASE_ERROR
}

export const createWorkspaceService = (
  workspaceRepository: WorkspaceRepository
) => {
  const parseId = (id: number): Result<number> => {
    const parsed = schemaValidator(workspaceIdInsertSchema, { id })

    if (!parsed.ok) return parsed

    return { ok: true, data: parsed.data.id }
  }

  const getAll = async (): Promise<Result<Workspace[]>> => {
    try {
      const data = await workspaceRepository.getAll()

      return { ok: true, data }
    } catch (error) {
      logDatabaseError(error)

      return { ok: false, code: Codes.DATABASE_ERROR }
    }
  }

  const getById = async (
    id: number
  ): Promise<Result<Workspace>> => {
    try {
      const parsedId = parseId(id)

      if (!parsedId.ok) return parsedId

      const workspace = await workspaceRepository.getById(parsedId.data)

      if (!workspace) {
        return { ok: false, code: Codes.NOT_FOUND }
      }

      return { ok: true, data: workspace }
    } catch (error) {
      logDatabaseError(error)

      return { ok: false, code: Codes.DATABASE_ERROR }
    }
  }

  const create = async (
    workspace: WorkspaceInput
  ): Promise<Result<Workspace>> => {
    const parsed = schemaValidator(workspaceInsertSchema, workspace)

    if (!parsed.ok) return parsed

    try {
      const data = await workspaceRepository.create(parsed.data)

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
  ): Promise<Result<Workspace>> => {
    const parsedId = parseId(id)

    if (!parsedId.ok) return parsedId

    const parsed = schemaValidator(workspaceUpdateSchema, workspace)

    if (!parsed.ok) return parsed

    try {
      const data = await workspaceRepository.update(parsedId.data, parsed.data)

      if (!data) {
        return { ok: false, code: Codes.NOT_FOUND }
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
  ): Promise<Result<void>> => {
    try {
      const parsed = parseId(id)

      if (!parsed.ok) return parsed

      const deleted = await workspaceRepository.delete(parsed.data)

      if (!deleted) {
        return { ok: false, code: Codes.NOT_FOUND }
      }

      return { ok: true, data: undefined }
    } catch (error) {
      logDatabaseError(error)

      return { ok: false, code: Codes.DATABASE_ERROR }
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
