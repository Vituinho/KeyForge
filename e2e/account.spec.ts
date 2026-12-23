import { expect, test } from "@playwright/test"
import { api, newAccount, register, signIn, watchForErrors } from "./helpers"

test("register, stay signed in, sign out and sign in again", async ({ page }) => {
  const noErrors = watchForErrors(page)
  const account = newAccount("acc")

  await page.goto("/multiplayer")
  await expect(page.getByRole("link", { name: "Sign In" })).toBeVisible()

  await register(page, account)
  await page.reload()
  await expect(page.getByRole("button", { name: "Sign Out" })).toBeVisible()
  expect((await api<{ id: string }>(page, "player")).status).toBe(200)

  await page.getByRole("button", { name: "Sign Out" }).click()
  await expect(page.getByRole("button", { name: "Sign Out" })).toHaveCount(0)
  expect((await api(page, "player")).status).toBe(401)

  await signIn(page, { ...account, password: "a-different-password" })
  await expect(page.getByText(/incorrect|invalid/i).first()).toBeVisible()
  expect(page.url()).toContain("/login")

  await signIn(page, account)
  await page.waitForURL("**/game")
  expect((await api(page, "player")).status).toBe(200)
  noErrors()
})

test("the sign-in page never redirects to another site", async ({ page }) => {
  const account = newAccount("redir")
  await register(page, account)
  await page.context().clearCookies()
  await page.evaluate(() => localStorage.clear())
  await page.goto("/login?returnUrl=https://example.com/")
  await page.fill("#login-email", account.email)
  await page.fill("#login-password", account.password)
  await page.getByRole("button", { name: "Sign In" }).click()
  await page.waitForURL("**/game")
  expect(new URL(page.url()).hostname).toBe("localhost")
})
