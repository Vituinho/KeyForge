import { expect, test, type Page } from "@playwright/test"
import { api, newAccount, register, watchForErrors } from "./helpers"

async function winFirstBattle(page: Page) {
  await page.goto("/battle?enemy=naruto")
  await page.getByRole("button", { name: "Start Battle" }).click()
  const text = page.getByTestId("typing-text")
  const victory = page.getByText("VICTORY", { exact: true })
  for (let round = 0; round < 30; round++) {
    await expect(text.or(victory).first()).toBeVisible()
    if (await victory.isVisible()) break
    // About 170 WPM: the server rejects transcripts typed faster than a person can.
    await page.keyboard.type(await text.innerText(), { delay: 70 })
    await page.waitForTimeout(700)
  }
  await expect(victory).toBeVisible()
}

test("a guest can win a campaign battle", async ({ page }) => {
  const noErrors = watchForErrors(page)
  await winFirstBattle(page)
  await expect(page.getByText("STAGE 2 UNLOCKED!")).toBeVisible()
  noErrors()
})

test("a guest can train weak keys and open an Academy drill", async ({ page }) => {
  const noErrors = watchForErrors(page)
  await page.goto("/training")
  const text = page.getByTestId("typing-text")
  await expect(page.getByText("1 / 4")).toBeVisible()
  await page.keyboard.type(await text.innerText(), { delay: 30 })
  await expect(page.getByText("2 / 4")).toBeVisible()

  await page.getByRole("button", { name: "Speed Test" }).click()
  await expect(page.getByRole("button", { name: "15s" })).toBeVisible()

  await page.goto("/academy")
  await page.getByRole("button", { name: /Recommended: A/ }).click()
  await expect(page.locator("[data-academy-drill]")).toBeVisible()
  await page.keyboard.type("aaaa ", { delay: 40 })
  await expect(page.getByText("Combo 5×")).toBeVisible()
  noErrors()
})

test("campaign rewards of an account are stored on the server", async ({ page }) => {
  const noErrors = watchForErrors(page)
  await register(page, newAccount("solo"))
  const before = await api<{ xp: number; level: number }>(page, "player")
  await winFirstBattle(page)
  await expect.poll(async () => {
    const { body } = await api<{ xp: number; level: number }>(page, "player")
    return body.level * 100_000 + body.xp
  }).toBeGreaterThan(before.body.level * 100_000 + before.body.xp)
  noErrors()
})

test("a phone can type with its on-screen keyboard", async ({ browser }) => {
  const context = await browser.newContext({ viewport: { width: 375, height: 780 }, hasTouch: true, isMobile: true })
  const page = await context.newPage()
  await page.goto("/training")
  const input = page.getByRole("textbox", { name: /typing input/i })
  await expect(input).toBeEditable()
  await input.focus()
  const expected = await page.getByTestId("typing-text").innerText()
  // insertText reproduces a virtual keyboard: an input event without a physical keydown.
  for (const character of expected) await page.keyboard.insertText(character)
  await expect(page.getByText("2 / 4")).toBeVisible()
  expect(await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)).toBeLessThanOrEqual(0)
  await context.close()
})
