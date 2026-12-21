/**
 * Log a Playwright browser into the running DSH Web GUI once.
 *   DSH_LOGIN_URL='http://127.0.0.1:3080/?token=...' node tests/e2e/login.mjs
 * The resulting storage state is written to .e2e/state.json (git-ignored).
 */
import { chromium } from 'playwright'
import { mkdir } from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..')
const loginUrl = process.env.DSH_LOGIN_URL
if (!loginUrl) {
  console.error('DSH_LOGIN_URL is required')
  process.exit(1)
}
await mkdir(path.join(root, '.e2e'), { recursive: true })
const browser = await chromium.launch({
  headless: true,
  executablePath: process.env.CHROME_PATH ?? '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
})
const context = await browser.newContext({ viewport: { width: 1440, height: 900 } })
const page = await context.newPage()
await page.goto(loginUrl, { waitUntil: 'domcontentloaded' })
await page.waitForSelector('button[aria-label="Novel studio"]', { timeout: 30000 })
await context.storageState({ path: path.join(root, '.e2e/state.json') })
console.log('Logged in and saved .e2e/state.json')
await browser.close()
