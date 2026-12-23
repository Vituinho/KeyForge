import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs"
import { expect, test } from "@playwright/test"
import { api, newAccount, register, signIn, type Account } from "./helpers"

const STATE = "e2e/.state/account.json"
type Saved = Account & { id: string; keyboardLayout: string }

// First run writes an account and a preference; the run after a restart reads them back.
test("account and preferences survive a restart of the services @persistence", async ({ page }) => {
  if (process.env.E2E_AFTER_RESTART) {
    expect(existsSync(STATE), "run the suite once before restarting").toBe(true)
    const saved = JSON.parse(readFileSync(STATE, "utf8")) as Saved
    await signIn(page, saved)
    await page.waitForURL("**/game")
    const player = await api<{ id: string; username: string }>(page, "player")
    expect(player.body).toMatchObject({ id: saved.id, username: saved.username })
    const inventory = await api<{ keyboardSettings?: { keyboardLayout?: string } }>(page, "inventory")
    expect(inventory.body.keyboardSettings?.keyboardLayout).toBe(saved.keyboardLayout)
    // A new browser profile gets the saved layout applied to the interface.
    await page.goto("/training")
    await expect.poll(() => page.evaluate(() => JSON.stringify(localStorage))).toContain(saved.keyboardLayout)
    return
  }
  const account = newAccount("keep")
  await register(page, account)
  const status = await page.evaluate(async () => (await fetch("/api/backend/preferences", {
    method: "PATCH", headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ keyboardSettings: { keyboardLayout: "ABNT2" } }),
  })).status)
  expect(status).toBe(200)
  const { body } = await api<{ id: string }>(page, "player")
  mkdirSync("e2e/.state", { recursive: true })
  writeFileSync(STATE, JSON.stringify({ ...account, id: body.id, keyboardLayout: "ABNT2" } satisfies Saved))
})
