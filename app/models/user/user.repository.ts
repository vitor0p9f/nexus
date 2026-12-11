import "server-only";
import {
  UserInput,
  usersTable,
  User,
  UserUpdateInput,
} from "@/drizzle/schemas/users";

import { eq } from "drizzle-orm";
import { NodePgDatabase } from "drizzle-orm/node-postgres";

export const createUserRepository = (databaseConnection: NodePgDatabase) => {
  const getAll = (): Promise<User[]> => {
    return databaseConnection
      .select()
      .from(usersTable);
  };

  const getByEmail = async (email: string): Promise<User | undefined> => {
    const [user] = await databaseConnection
      .select()
      .from(usersTable)
      .where(eq(usersTable.email, email))
      .limit(1);

    return user;
  };

  const create = async (user: UserInput): Promise<User | undefined> => {
    const [created] = await databaseConnection
      .insert(usersTable)
      .values(user)
      .returning();

    return created;
  };

  const update = async (email: string, updatedUser: UserUpdateInput): Promise<User | undefined> => {
    const [updated] = await databaseConnection
      .update(usersTable)
      .set(updatedUser)
      .where(eq(usersTable.email, email))
      .returning();

    return updated;
  };

  const deleteUser = async (email: string): Promise<User | undefined> => {
    const [deleted] = await databaseConnection
      .delete(usersTable)
      .where(eq(usersTable.email, email))
      .returning();

    return deleted;
  };

  return {
    getAll,
    getByEmail,
    create,
    update,
    delete: deleteUser,
  };
};

export type UserRepository = ReturnType<typeof createUserRepository>
