import { createUserRepository } from "@/app/models/user/user.repository";
import { databaseConnection } from "@/drizzle/connection";
import { createUserService } from "@/app/models/user/user.service";
import * as userActions from "@/app/models/user/user.actions"

const userRepository = createUserRepository(databaseConnection)
const userService = createUserService(userRepository)

export const services = {
  user: userService
}

export const actions = {
  user: {
    ...userActions,
    delete: userActions.deleteUser
  }
}
