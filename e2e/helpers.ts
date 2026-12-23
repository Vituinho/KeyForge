import { expect, type Browser, type Page } from "@playwright/test"

export const PASSWORD = "local-test-password-only"

/** A unique synthetic identity for every run. */
export function newAccount(prefix: string) {
  const suffix = `${Date.now().toString(36).slice(-6)}${Math.floor(Math.random() * 90 + 10)}`
  const username = `${prefix}_${suffix}`.slice(0, 20)
  return { username, email: `${username.toLowerCase()}@example.com`, password: PASSWORD }
}
export type Account = ReturnType<typeof newAccount>

export async function register(page: Page, account: Account) {
  await page.goto("/register")
  await page.fill("#register-username", account.username)
  await page.fill("#register-email", account.email)
  await page.fill("#register-password", account.password)
  await page.fill("#register-confirmPassword", account.password)
  const submit = page.getByRole("button", { name: "Create Account" })
  await submit.click()
  // Every local visitor shares one address; wait out the sign-up limit instead of failing.
  const limited = page.getByText("Too many attempts")
  const outcome = await Promise.race([
    page.waitForURL("**/game").then(() => "in"),
    limited.waitFor().then(() => "limited"),
  ])
  if (outcome === "limited") {
    await page.waitForTimeout(61_000)
    await submit.click()
    await page.waitForURL("**/game")
  }
  await closeTutorial(page)
}

/** The first visit to the dashboard opens a tutorial over the page. */
export async function closeTutorial(page: Page) {
  const dialog = page.getByRole("dialog")
  if (await dialog.waitFor({ timeout: 4_000 }).then(() => true, () => false)) {
    await page.keyboard.press("Escape")
    await expect(dialog).toHaveCount(0)
  }
}

export async function signIn(page: Page, account: { email: string; password: string }) {
  await page.goto("/login")
  await page.fill("#login-email", account.email)
  await page.fill("#login-password", account.password)
  await page.getByRole("button", { name: "Sign In" }).click()
}

/** A separate browser profile with its own cookies, signed in to a new account. */
export async function newPlayer(browser: Browser, prefix: string) {
  const context = await browser.newContext()
  const page = await context.newPage()
  const account = newAccount(prefix)
  await register(page, account)
  return { context, page, account }
}

/** Server state for the signed-in account of this page. */
export async function api<T>(page: Page, path: string): Promise<{ status: number; body: T }> {
  return page.evaluate(async url => {
    const response = await fetch(url, { cache: "no-store" })
    return { status: response.status, body: await response.json().catch(() => null) }
  }, `/api/backend/${path}`)
}

/** Fails the test on uncaught page errors and unexpected server errors. */
export function watchForErrors(page: Page) {
  const problems: string[] = []
  page.on("pageerror", error => problems.push(error.message))
  page.on("response", response => { if (response.status() >= 500) problems.push(`HTTP ${response.status()} ${response.url()}`) })
  return () => expect(problems).toEqual([])
}

export async function typeArenaWord(page: Page) {
  const word = (await page.getByTestId("arena-word").innerText({ timeout: 2_000 })).replace(/\s/g, "")
  await page.keyboard.type(`${word} `, { delay: 60 })
}
