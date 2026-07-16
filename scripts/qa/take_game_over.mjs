import { chromium } from 'playwright';
import fs from 'fs';
import path from 'path';

const artifactsDir = process.env.ARTIFACTS_DIR || process.cwd();
const outDir = path.join(artifactsDir, 'screenshots');
if (!fs.existsSync(outDir)) {
  fs.mkdirSync(outDir, { recursive: true });
}

async function run() {
  const browser = await chromium.launch();
  const context = await browser.newContext();
  const page = await context.newPage();
  
  async function captureFixture(fixtureName, name, width, height) {
    await page.setViewportSize({ width, height });
    await page.goto(`http://localhost:5173/dev/screens`);
    await page.waitForTimeout(500);
    await page.click(`text="${fixtureName}"`);
    await page.waitForTimeout(500);
    const rootLength = await page.evaluate(() => document.getElementById('root')?.innerHTML.length || 0);
    const filepath = path.join(outDir, `${name}.png`);
    await page.screenshot({ path: filepath, fullPage: false });
    console.log(`[${name}] Root Length: ${rootLength}, Saved: ${filepath}`);
  }

  console.log('Capturing Game Over screens...');
  
  await captureFixture('Game Over: Town Wins', 'game_over_town_375', 375, 812);
  await captureFixture('Game Over: Mafia Wins', 'game_over_mafia_375', 375, 812);
  await captureFixture('Game Over: Town Wins', 'game_over_town_320', 320, 812);
  await captureFixture('Game Over: Mafia Wins', 'game_over_mafia_320', 320, 812);
  
  await browser.close();
  console.log('Done.');
}

run().catch(console.error);
