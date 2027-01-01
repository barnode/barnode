// Renders a poster page to a 300-dpi PNG.  Usage: node render.js <page> [--bleed] [--preview]
// --bleed adds 3 mm on every side (2552 x 3580 px); plain output is A4 (2480 x 3508 px).
const { chromium } = require('playwright');
const path = require('path');
const NAMES = { january: 'ssa-tennis-tournament-5th-edition-january' };
(async () => {
  const preview = process.argv.includes('--preview'), bleed = process.argv.includes('--bleed');
  const which = process.argv.slice(2).find(a => !a.startsWith('--')) || 'january', B = bleed ? 18 : 0;
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1240 + 2 * B, height: 1754 + 2 * B }, deviceScaleFactor: preview ? 1 : 2 });
  await page.goto('file://' + path.join(__dirname, which + '.html') + (bleed ? '#bleed' : ''));
  await page.waitForSelector('body[data-ready="1"]');
  const name = preview ? 'preview' : NAMES[which];
  await page.screenshot({ path: path.join(__dirname, 'output', name + (bleed ? '-bleed-3mm' : '') + '.png') });
  await browser.close();
})();
