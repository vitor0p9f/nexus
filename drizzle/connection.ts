import "server-only"
import dotenv from "dotenv"
import { drizzle } from 'drizzle-orm/node-postgres';
import { PathLike } from "node:fs";

const createDatabaseConnection = (envFile: PathLike) => {
  const { parsed, error } = dotenv.config({
    path: envFile.toString(),
    override: false
  })

  if (error) throw error

  const connectionString = parsed?.POSTGRES_DB_URL

  if (!connectionString) throw Error(`Key POSTGRES_DB_URL not defined in ${envFile.toString()}`)

  return drizzle(connectionString)
}

export const databaseConnection = createDatabaseConnection(".env")
export const testDatabaseConnection = createDatabaseConnection(".env.test")
