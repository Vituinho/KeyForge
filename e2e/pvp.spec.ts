import { expect, test, type Browser, type Page } from "@playwright/test"
import { api, newPlayer, typeArenaWord, watchForErrors } from "./helpers"

type Player = Awaited<ReturnType<typeof newPlayer>>
let host: Player, guest: Player, outsider: Player

test.describe.configure({ mode: "serial" })
test.beforeAll(async ({ browser }: { browser: Browser }) => {
  host = await newPlayer(browser, "host")
  guest = await newPlayer(browser, "guest")
  outsider = await newPlayer(browser, "out")
})
test.afterAll(async () => {
  for (const player of [host, guest, outsider]) await player?.context.close()
})

/** Creates a private room, joins it and waits until both are in the arena. */
async function startDuel(a: Page, b: Page) {
  await a.goto("/multiplayer")
  await a.getByRole("button", { name: "Create Room" }).click()
  const code = (await a.getByText(/KF-[0-9A-F]{6}/).first().innerText()).match(/KF-[0-9A-F]{6}/)![0]
  await b.goto("/multiplayer")
  await b.getByPlaceholder(/KF-|code/i).fill(code)
  await b.getByRole("button", { name: "Join Room" }).click()
  await a.getByRole("button", { name: "Ready Up" }).click()
  await b.getByRole("button", { name: "Ready Up" }).click()
  await Promise.all([a, b].map(page => expect(page.getByTestId("arena-word")).toBeVisible({ timeout: 40_000 })))
  // Words are only accepted once the countdown ends.
  await a.waitForTimeout(3_500)
  return { code, matchId: new URL(a.url()).searchParams.get("matchId")! }
}

test("two accounts play a whole private match", async () => {
  const noErrors = [watchForErrors(host.page), watchForErrors(guest.page)]
  const { matchId } = await startDuel(host.page, guest.page)
  const victory = host.page.getByText("SHINOBI VICTORY!")
  for (let turn = 0; turn < 40 && !(await victory.isVisible()); turn++) {
    await typeArenaWord(host.page).catch(() => {})
    if (turn % 3 === 0) await typeArenaWord(guest.page).catch(() => {})
  }
  await expect(victory).toBeVisible()
  await expect(guest.page.getByText("CHAKRA DEPLETED")).toBeVisible()
  await expect(host.page.getByText("Authoritative result synchronized to Cloud Save")).toBeVisible()
  await expect(host.page.getByText("Verified rewards are unavailable")).toHaveCount(0)

  const result = await api<{ winner_id: string; player_1_id: string }>(host.page, `matches/${matchId}/result`)
  expect(result.body.winner_id).toBe(result.body.player_1_id)

  // A third account can read neither the match nor the players in it.
  expect((await api(outsider.page, `matches/${matchId}`)).status).toBeGreaterThanOrEqual(400)
  expect((await api(outsider.page, `players/${result.body.winner_id}`)).status).toBe(403)
  noErrors.forEach(check => check())
})

test("forfeiting hands the victory to the opponent", async () => {
  await startDuel(host.page, guest.page)
  await guest.page.getByRole("button", { name: "Forfeit" }).click()
  await guest.page.getByRole("button", { name: "Confirm Forfeit" }).click()
  await expect(host.page.getByText("SHINOBI VICTORY!")).toBeVisible()
  await expect(guest.page.getByText("CHAKRA DEPLETED")).toBeVisible()
})

test("an opponent who disconnects loses after the grace period", async () => {
  await startDuel(host.page, guest.page)
  await guest.page.goto("about:blank")
  await expect(host.page.getByText("OPPONENT CHAKRA LINK LOST")).toBeVisible({ timeout: 40_000 })
  await expect(host.page.getByText("SHINOBI VICTORY!")).toBeVisible({ timeout: 60_000 })
})

test("quick match pairs two waiting players", async () => {
  await Promise.all([host.page, guest.page].map(page => page.goto("/multiplayer")))
  await Promise.all([host.page, guest.page].map(page => page.getByRole("button", { name: "Find Opponent" }).click()))
  await Promise.all([host.page, guest.page].map(page => page.waitForURL(/arena\?matchId=/, { timeout: 30_000 })))
  const ids = [host.page, guest.page].map(page => new URL(page.url()).searchParams.get("matchId"))
  expect(ids[0]).toBe(ids[1])
})

test("quick match offers a practice bot when nobody is waiting", async () => {
  // The paired players above are still in an unfinished match and would be sent back to it.
  await outsider.page.goto("/multiplayer")
  await outsider.page.getByRole("button", { name: "Find Opponent" }).click()
  await outsider.page.waitForURL(/arena\?matchId=match_/, { timeout: 30_000 })
  await expect(outsider.page.getByTestId("arena-word")).toBeVisible({ timeout: 40_000 })
})
