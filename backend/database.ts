import { PrismaPg } from "@prisma/adapter-pg"
import { PrismaClient, Prisma } from "./generated/client"
export { Prisma }
export type Database = PrismaClient
export type Transaction = Prisma.TransactionClient
export const json = (value: unknown): Prisma.InputJsonValue => JSON.parse(JSON.stringify(value))
export function database(connectionString: string) {
  return new PrismaClient({ adapter: new PrismaPg({ connectionString, max: 10, connectionTimeoutMillis: 5000 }) })
}
/** Serializable conflicts arrive as a Prisma code or, with the pg adapter, as a driver error. */
export function isWriteConflict(error: unknown): boolean {
  if (error instanceof Prisma.PrismaClientKnownRequestError) return error.code === "P2034"
  return error instanceof Error && error.name === "DriverAdapterError" && error.message.includes("TransactionWriteConflict")
}
export async function transaction<T>(db: Database, run: (tx: Transaction) => Promise<T>): Promise<T> {
  for (let attempt = 0; ; attempt++) {
    try { return await db.$transaction(run, { isolationLevel: "Serializable", maxWait: 10000, timeout: 15000 }) }
    catch (error) {
      if (!isWriteConflict(error) || attempt >= 7) throw error
      // Jitter keeps the same two requests from colliding again.
      await new Promise(resolve => setTimeout(resolve, Math.random() * 20 * (attempt + 1)))
    }
  }
}
