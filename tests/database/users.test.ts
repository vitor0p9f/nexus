
import { UFS, UserInput, usersTable, UserUpdateInput } from "@/drizzle/schemas/users"
import { beforeEach, describe, expect, test } from "vitest"
import { testDatabaseConnection } from "@/drizzle/connection"
import { createUserService } from "@/app/models/user/user.service"
import { createUserRepository } from "@/app/models/user/user.repository"
import { faker } from "@faker-js/faker"

const userRepository = createUserRepository(testDatabaseConnection)
const userService = createUserService(userRepository)

beforeEach(async () => {
  await testDatabaseConnection.delete(usersTable)
})

const createRandomUser = (): UserInput => ({
  name: faker.person.fullName(),
  email: faker.internet.email(),
  phone: faker.phone.number({ style: "international" }),
  city: faker.location.city(),
  state: faker.helpers.arrayElement(UFS)
})

describe("Create function", () => {
  test("creates a user successfully", async () => {
    const user = createRandomUser()

    const created = await userService.create(user)

    expect(created).toMatchObject(user)
  })

  test("blocks invalid email user creation", async () => {
    const user = createRandomUser()

    user.email = user.email.replace("@", ".")

    await expect(userService.create(user))
      .rejects.toThrow("Invalid e-mail format")
  })

  test("blocks invalid phone user creation", async () => {
    const user = createRandomUser()

    user.phone = user.phone.replace("+", ".")

    await expect(userService.create(user))
      .rejects.toThrow("Invalid phone format")
  })

  test("blocks duplicated user creation", async () => {
    const user = createRandomUser()

    await userService.create(user)

    await expect(userService.create(user))
      .rejects.toMatchObject({
        cause: {
          message: 'duplicate key value violates unique constraint "users_email_key"'
        }
      })
  })
})

describe("Read function", () => {
  test("gets a user by email", async () => {
    const user = createRandomUser()

    await userService.create(user)

    const result = await userService.getByEmail(user.email)

    expect(result).toMatchObject(user)
  })

  test("returns undefined when user does not exist", async () => {
    const user = createRandomUser()

    const result = await userService.getByEmail(user.email)

    expect(result).toBeUndefined()
  })

  test("gets all users", async () => {
    const users = [
      createRandomUser(),
      createRandomUser(),
      createRandomUser()
    ]

    for (const user of users) {
      await userService.create(user)
    }

    const result = await userService.getAll()

    expect(result).toHaveLength(users.length)

    for (const user of users) {
      expect(result).toContainEqual(expect.objectContaining(user))
    }
  })
})

describe("Update function", () => {
  test("updates a user successfully", async () => {
    const user = createRandomUser()

    await userService.create(user)

    const updated: UserUpdateInput = {
      name: faker.person.fullName(),
      city: faker.location.city()
    }

    const result = await userService.update(user.email, updated)

    expect(result).toMatchObject(updated)
  })

  test("blocks update of a nonexistent user", async () => {
    const user = createRandomUser()

    const updated: UserUpdateInput = {
      name: faker.person.fullName()
    }

    await expect(userService.update(user.email, updated))
      .rejects.toThrow("User not found")
  })

  test("blocks invalid email user update", async () => {
    const user = createRandomUser()

    await userService.create(user)

    const updated: UserUpdateInput = {
      email: user.email.replace("@", ".")
    }

    await expect(userService.update(user.email, updated))
      .rejects.toThrow("Invalid e-mail format")
  })

  test("blocks invalid phone user update", async () => {
    const user = createRandomUser()

    await userService.create(user)

    const updated: UserUpdateInput = {
      phone: user.phone.replace("+", "")
    }

    await expect(userService.update(user.email, updated))
      .rejects.toThrow("Invalid phone format")
  })

  test("blocks update user email to an existing one", async () => {
    const user1 = createRandomUser()
    const user2 = createRandomUser()

    await userService.create(user1)
    await userService.create(user2)

    const updated: UserUpdateInput = {
      email: user1.email
    }

    await expect(userService.update(user2.email, updated))
      .rejects.toMatchObject({
        cause: {
          message: 'duplicate key value violates unique constraint "users_email_key"'
        }
      })
  })
})

describe("Delete function", () => {
  test("deletes an existing user successfully", async () => {
    const user = createRandomUser()

    await userService.create(user)

    const deleted = await userService.delete(user.email)

    expect(deleted).toMatchObject(user)

    const result = await userService.getByEmail(user.email)

    expect(result).toBeUndefined()
  })

  test("blocks delete of a nonexistent user", async () => {
    const user = createRandomUser()

    await expect(userService.delete(user.email))
      .rejects.toThrow("User not found")
  })
})
