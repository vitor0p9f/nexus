"use server"

import { services } from "@/app/binds"
import { UserInput, UserUpdateInput } from "@/drizzle/schemas/users"

export const getAll = async () => {
  return await services.user.getAll()
}

export const getByEmail = async (email: string) => {
  return await services.user.getByEmail(email)
}

export const create = async (user: UserInput) => {
  return await services.user.create(user)
}

export const edit = async (email: string, user: UserUpdateInput) => {
  return await services.user.update(email, user)
}

export const deleteUser = async (email: string) => {
  return await services.user.delete(email)
}
