// Screenshots for docs/: the whole page, then each structure once it has loaded.
// Usage: node shoot.mjs http://127.0.0.1:8777/ docs/
import { chromium } from 'playwright-core'
const [url, out] = process.argv.slice(2)
const browser = await chromium.launch({ executablePath: process.env.CHROME || '/usr/bin/google-chrome',
  args: ['--no-sandbox', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] })
const page = await browser.newPage({ viewport: { width: 1280, height: 900 } })
await page.goto(url, { waitUntil: 'networkidle' })
await page.click('#next'); await page.click('#next')          // show the cross-linking stage in the full-page shot
await page.waitForFunction(() => document.querySelectorAll('.mol[data-ready="yes"]').length === 2, null, { timeout: 90000 })
await page.waitForTimeout(1500)
await page.screenshot({ path: `${out}page.png`, fullPage: true })
const boxes = await page.$$('.mol')
for (const [i, box] of boxes.entries()) { await box.scrollIntoViewIfNeeded(); await page.waitForTimeout(800); await box.screenshot({ path: `${out}structure-${i + 1}.png` }) }
await browser.close()
console.log(`saved page.png and ${boxes.length} structure shots`)
