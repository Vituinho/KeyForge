/**
 * One-shot job run by Docker Compose before the backend starts.
 * Applies the committed migrations as the database owner, then creates the
 * unprivileged role used by the running application. Safe to run repeatedly.
 */
import { execFileSync } from "node:child_process"
import pg from "pg"

const ownerUrl = process.env.DATABASE_MIGRATION_URL
const appPassword = process.env.KEYFORGE_DB_PASSWORD
if (!ownerUrl) throw new Error("DATABASE_MIGRATION_URL is required")
if (!appPassword || appPassword.length < 24) throw new Error("KEYFORGE_DB_PASSWORD is missing or too short. Run the setup script.")

execFileSync(process.execPath, ["node_modules/prisma/build/index.js", "migrate", "deploy"], { stdio: "inherit" })

const client = new pg.Client({ connectionString: ownerUrl })
await client.connect()
try {
  const database = client.escapeIdentifier((await client.query("SELECT current_database() AS name")).rows[0].name)
  const exists = (await client.query("SELECT 1 FROM pg_roles WHERE rolname = 'keyforge_app'")).rowCount
  if (!exists) await client.query("CREATE ROLE keyforge_app LOGIN NOSUPERUSER NOCREATEDB NOCREATEROLE NOINHERIT NOBYPASSRLS")
  await client.query(`ALTER ROLE keyforge_app PASSWORD ${client.escapeLiteral(appPassword)}`)
  await client.query(`GRANT CONNECT ON DATABASE ${database} TO keyforge_app`)
  await client.query("GRANT USAGE ON SCHEMA public TO keyforge_app")
  await client.query("GRANT SELECT, INSERT, UPDATE, DELETE ON ALL TABLES IN SCHEMA public TO keyforge_app")
  await client.query('REVOKE ALL ON "_prisma_migrations" FROM keyforge_app')
  await client.query("REVOKE CREATE ON SCHEMA public FROM keyforge_app, PUBLIC")
  console.log("Database is migrated and the application role is ready.")
} finally {
  await client.end()
}
