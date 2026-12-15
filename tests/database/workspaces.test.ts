import { beforeEach, describe, expect, test } from "vitest"
import { testDatabaseConnection } from "@/drizzle/connection"
import { faker } from "@faker-js/faker"
import { createWorkspaceRepository } from "@/app/models/workspace/workspace.repository"
import { createWorkspaceService } from "@/app/models/workspace/workspace.service"
import { WorkspaceInput, workspacesTable } from "@/drizzle/schemas/workspaces"
import { WorkspaceCodes } from "@/app/models/workspace/workspace.codes"

const workspaceRepository = createWorkspaceRepository(testDatabaseConnection)
const workspaceService = createWorkspaceService(workspaceRepository)

beforeEach(async () => {
  await testDatabaseConnection.delete(workspacesTable)
})

const createRandomWorkspace = (): WorkspaceInput => ({
  name: faker.string.alpha(10)
})

describe("Create function", () => {
  test("creates a workspace successfully", async () => {
    const workspace = createRandomWorkspace()

    const result = await workspaceService.create(workspace)

    expect(result).toMatchObject({
      ok: true,
      data: workspace
    })
  })

  test("blocks invalid name workspace creation", async () => {
    const workspace = createRandomWorkspace()

    workspace.name = ""

    const result = await workspaceService.create(workspace)

    expect(result).toMatchObject({
      ok: false,
      code: WorkspaceCodes.VALIDATION_ERROR
    })
  })

  test("blocks duplicated workspace creation", async () => {
    const workspace = createRandomWorkspace()

    await workspaceService.create(workspace)

    const result = await workspaceService.create(workspace)

    expect(result).toMatchObject({
      ok: false,
      code: WorkspaceCodes.NAME_TAKEN
    })
  })
})

describe("Read function", () => {
  test("gets a workspace by id", async () => {
    const workspace = createRandomWorkspace()

    const workspaceResult = await workspaceService.create(workspace)

    if (!workspaceResult.ok) return

    const result = await workspaceService.getById(workspaceResult.data.id)

    expect(result).toMatchObject({
      ok: true,
      data: workspaceResult.data
    })
  })

  test("returns not found code when user does not exist", async () => {
    const workspace = createRandomWorkspace()

    const workspaceResult = await workspaceService.create(workspace)

    if (!workspaceResult.ok) throw Error()

    const result = await workspaceService.getById(workspaceResult.data.id + 1)

    expect(result).toMatchObject({
      ok: false,
      code: WorkspaceCodes.NOT_FOUND
    })
  })

  test("gets all workspaces", async () => {
    const workspaces = [
      createRandomWorkspace(),
      createRandomWorkspace(),
      createRandomWorkspace()
    ]

    for (const workspace of workspaces) {
      await workspaceService.create(workspace)
    }

    const result = await workspaceService.getAll()

    if (!result.ok) throw Error()

    expect(result.data).toHaveLength(workspaces.length)

    for (const workspace of workspaces) {
      expect(result.data).toContainEqual(expect.objectContaining(workspace))
    }
  })
})

describe("Update function", () => {
  test("updates a workspace successfully", async () => {
    const workspace = createRandomWorkspace()

    const creationResul = await workspaceService.create(workspace)

    if (!creationResul.ok) throw Error()

    workspace.name += "_test"

    const result = await workspaceService.update(creationResul.data.id, workspace)

    expect(result).toMatchObject({
      ok: true,
      data: workspace
    })
  })

  test("blocks update of a nonexistent workspace", async () => {
    const workspace = createRandomWorkspace()

    workspace.name += "_test"

    const result = await workspaceService.update(999_999, workspace)

    expect(result).toMatchObject({
      ok: false,
      code: WorkspaceCodes.NOT_FOUND
    })
  })

  test("blocks invalid workspace name update", async () => {
    const workspace = createRandomWorkspace()

    const creationResult = await workspaceService.create(workspace)

    if (!creationResult.ok) throw Error()

    workspace.name = ""

    const result = await workspaceService.update(creationResult.data.id, workspace)

    expect(result).toMatchObject({
      ok: false,
      code: WorkspaceCodes.VALIDATION_ERROR,
      errors: [
        {
          message: "Workspace name is required",
          path: "name"
        }
      ]
    })
  })

  test("blocks update workspace name to an existing one", async () => {
    const first = createRandomWorkspace()
    const second = createRandomWorkspace()

    const firstResult = await workspaceService.create(first)
    const secondResult = await workspaceService.create(second)

    if (!firstResult.ok) throw new Error(`setup falhou: ${firstResult.code}`)
    if (!secondResult.ok) throw new Error(`setup falhou: ${secondResult.code}`)

    const result = await workspaceService.update(secondResult.data.id, {
      name: first.name,
    })

    expect(result).toEqual({
      ok: false,
      code: WorkspaceCodes.NAME_TAKEN,
    })
  })
})

describe("Delete function", () => {
  test("deletes an existing workspace successfully", async () => {
    const workspace = createRandomWorkspace()
    const creation = await workspaceService.create(workspace)

    if (!creation.ok) throw new Error(`setup falhou: ${creation.code}`)

    const result = await workspaceService.delete(creation.data.id)

    expect(result).toEqual({ ok: true, data: undefined })

    const afterDelete = await workspaceService.getById(creation.data.id)
    expect(afterDelete).toEqual({ ok: false, code: WorkspaceCodes.NOT_FOUND })
  })

  test("blocks delete of a nonexistent workspace", async () => {
    const result = await workspaceService.delete(999_999)

    expect(result).toEqual({ ok: false, code: WorkspaceCodes.NOT_FOUND })
  })
})
