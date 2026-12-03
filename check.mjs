// Browser check: the story reaches all four stages and ends on the "not proof" stage, the step buttons work, and both
// structures load with the expected chains. Usage: node check.mjs http://127.0.0.1:8777/  (needs internet: 3Dmol CDN + RCSB)
import { chromium } from 'playwright-core'
const browser = await chromium.launch({ executablePath: process.env.CHROME || '/usr/bin/google-chrome',
  args: ['--no-sandbox', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] })
const page = await browser.newPage()
const errors = []
page.on('pageerror', e => errors.push(String(e)))
await page.goto(process.argv[2], { waitUntil: 'networkidle' })
const stages = new Set()
await page.click('#play')
for (let i = 0; i < 40; i++) { stages.add(await page.getAttribute('#story', 'data-stage')); await page.waitForTimeout(250) }
const last = await page.textContent('#caption')
await page.click('#back')
const afterBack = await page.getAttribute('#story', 'data-stage')
await page.waitForFunction(() => document.querySelectorAll('.mol[data-ready="yes"]').length === 2, null, { timeout: 90000 })
const chains = await page.evaluate(() => Object.fromEntries(Object.entries(window.molViewers).map(([id, v]) =>
  [id, [...new Set(v.getModel().selectedAtoms({}).map(a => a.chain))].sort().join('')])))
await browser.close()
const ok = stages.size === 4 && /not proof/.test(last) && afterBack === '2' && chains['2Y7Q']?.includes('A') && chains['5G64']?.includes('H') && !errors.length
console.log(JSON.stringify({ stages: [...stages].sort(), last: last.slice(0, 50), afterBack, chains, errors }))
console.log(ok ? 'EXPLAINER OK' : 'EXPLAINER FAIL')
process.exit(ok ? 0 : 1)
