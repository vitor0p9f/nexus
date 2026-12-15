"use server"

import { services } from "@/app/binds.services"
import { WorkspaceInput, WorkspaceUpdateInput } from "@/drizzle/schemas/workspaces"

export const getAll = async () => {
  return await services.workspace.getAll()
}

export const getById = async (id: number) => {
  return await services.workspace.getById(id)
}

export const create = async (workspace: WorkspaceInput) => {
  return await services.workspace.create(workspace)
}

export const edit = async (id: number, workspace: WorkspaceUpdateInput) => {
  return await services.workspace.update(id, workspace)
}

export const deleteWorkspace = async (id: number) => {
  return await services.workspace.delete(id)
}
