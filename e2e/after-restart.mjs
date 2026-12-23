// Runs the persistence check in "after restart" mode on any operating system.
import { spawnSync } from "node:child_process"

const result = spawnSync(process.execPath, ["node_modules/@playwright/test/cli.js", "test", "--grep", "@persistence"], {
  stdio: "inherit", env: { ...process.env, E2E_AFTER_RESTART: "1" },
})
process.exit(result.status ?? 1)
