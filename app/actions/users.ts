'use server'

import { UserInput, usersTable, userInsertSchema, User, UserUpdateInput, userUpdateSchema } from "@/drizzle/schemas/users";
import { db } from "@/app/database/client";
import z from "zod";
import { eq } from "drizzle-orm";

export async function createUser(input: UserInput): Promise<User[]> {
  const user = userInsertSchema.parse(input)

  return await db.insert(usersTable).values(user).returning()
}

export async function readUser(email: string): Promise<User | undefined> {
  const validEmail = z.email().parse(email)

  const [user] = await db.select().from(usersTable).where(eq(usersTable.email, validEmail))

  return user
}

export async function editUser(email:string, input: UserUpdateInput) {
  const validEmail = z.email().parse(email)
  const user = userUpdateSchema.parse(input)

  await db.update(usersTable).set(user).where(eq(usersTable.email, validEmail))
}

export async function deleteUser(email: string) {
  const validEmail = z.email().parse(email)

  await db.delete(usersTable).where(eq(usersTable.email, validEmail))
}
