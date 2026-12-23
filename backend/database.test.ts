import test from "node:test"
import assert from "node:assert/strict"
import { isWriteConflict, Prisma } from "./database"

test("recognises both shapes of a serializable write conflict", () => {
  assert.equal(isWriteConflict(new Prisma.PrismaClientKnownRequestError("conflict", { code: "P2034", clientVersion: "7" })), true)
  assert.equal(isWriteConflict(Object.assign(new Error("TransactionWriteConflict"), { name: "DriverAdapterError" })), true)
  assert.equal(isWriteConflict(new Prisma.PrismaClientKnownRequestError("unique", { code: "P2002", clientVersion: "7" })), false)
  assert.equal(isWriteConflict(new Error("TransactionWriteConflict")), false)
})
