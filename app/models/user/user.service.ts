import { UserInput, userInsertSchema, UserUpdateInput, userUpdateSchema } from "@/drizzle/schemas/users";
import { UserRepository } from "./user.repository";
import { z } from "zod";

export const createUserService = (userRepository: UserRepository) => {
  const validate = <T>(schema: z.ZodType<T>, data: unknown) => {
    const result = schema.safeParse(data)

    if (!result.success) {
        throw new Error(
          result.error.issues.map(issue => issue.message).join(", ")
        )
      }

    return result.data
  }

  const emailSchema = z.email()

  const getAll = async () => {
    return userRepository.getAll()
  }

  const getByEmail = async (email: string) => {
    return userRepository.getByEmail(validate(emailSchema, email))
  }

  const create = async (user: UserInput) => {
    return userRepository.create(validate(userInsertSchema, user))
  }

  const update = async (email: string, user: UserUpdateInput) => {
    const oldUser = await userRepository.getByEmail(validate(emailSchema, email))

    if (!oldUser) throw Error("User not found")

    return userRepository.update(validate(emailSchema, email), validate(userUpdateSchema, user))
  }

  const deleteUser = async (email: string) => {
    const user = await userRepository.getByEmail(validate(emailSchema, email))

    if (!user) throw Error("User not found")

    return userRepository.delete(validate(emailSchema, email));
  };

  return {
    getAll,
    getByEmail,
    create,
    update,
    delete: deleteUser
  };
}
