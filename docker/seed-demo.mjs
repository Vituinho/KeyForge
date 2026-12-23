/**
 * Creates two synthetic accounts for trying PvP on a local installation.
 * It goes through the public sign-up endpoint, so the accounts are ordinary ones.
 * The password comes from .env and is never printed.
 */
const api = process.env.BACKEND_URL ?? "http://backend:4000"
const origin = process.env.FRONTEND_ORIGIN
const proxySecret = process.env.BACKEND_PROXY_SECRET
const password = process.env.DEMO_PASSWORD

const accounts = [
  { name: "DemoNaruto", email: "demo.naruto@example.com" },
  { name: "DemoSasuke", email: "demo.sasuke@example.com" },
]

if (!origin || !proxySecret) throw new Error("FRONTEND_ORIGIN and BACKEND_PROXY_SECRET are required")
if (!password || password.length < 12) throw new Error("DEMO_PASSWORD is missing from .env. Run the setup script.")
if (!["localhost", "127.0.0.1", "[::1]"].includes(new URL(origin).hostname)) throw new Error("Demo accounts are only created for a local installation")

for (const account of accounts) {
  const response = await fetch(`${api}/api/auth/sign-up/email`, {
    method: "POST",
    headers: { "Content-Type": "application/json", origin, "x-keyforge-proxy": proxySecret },
    body: JSON.stringify({ ...account, password }),
  })
  if (response.ok) console.log(`Created ${account.email}`)
  else {
    const body = await response.json().catch(() => ({}))
    if (`${body.code} ${body.message}`.match(/USER_ALREADY_EXISTS|USERNAME_TAKEN/)) console.log(`${account.email} already exists`)
    else throw new Error(`Could not create ${account.email} (HTTP ${response.status} ${body.code ?? ""})`)
  }
}
console.log("Sign in with either e-mail and the DEMO_PASSWORD stored in your .env file.")
