import "server-only"
import { createUserRepository } from "@/app/models/user/user.repository";
import { databaseConnection } from "@/drizzle/connection";
import { createUserService } from "@/app/models/user/user.service";
import { createWorkspaceRepository } from "./models/workspace/workspace.repository";
import { createWorkspaceService } from "./models/workspace/workspace.service";

const userRepository = createUserRepository(databaseConnection)
const userService = createUserService(userRepository)

const workspaceRepository = createWorkspaceRepository(databaseConnection)
const workspaceService = createWorkspaceService(workspaceRepository)

export const services = {
  user: userService,
  workspace: workspaceService
}
