import "server-only"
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

  const getAll = () => {
    return userRepository.getAll()
  }

  const getByEmail = (email: string) => {
    return userRepository.getByEmail(validate(emailSchema, email))
  }

  const create = (user: UserInput) => {
    return userRepository.create(validate(userInsertSchema, user))
  }

  const update = (email: string, user: UserUpdateInput) => {
    return userRepository.update(validate(emailSchema, email), validate(userUpdateSchema, user))
  }

  const deleteUser = async (email: string) => {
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
