import { chromium } from 'playwright';
import path from 'path';
import fs from 'fs';

const ARTIFACT_DIR = '/Users/anandralhan/.gemini/antigravity-cli/brain/2cb2610c-4cd0-4995-ba34-4899538b0c5e/screenshots';
if (!fs.existsSync(ARTIFACT_DIR)) fs.mkdirSync(ARTIFACT_DIR, { recursive: true });

async function run() {
  const browser = await chromium.launch();
  const roles = ['Mafia', 'Doctor', 'Detective', 'Villager'];
  const viewports = [{ width: 320, height: 568 }, { width: 375, height: 667 }];
  
  for (const viewport of viewports) {
    const page = await browser.newPage({ viewport, deviceScaleFactor: 2 });
    
    for (const role of roles) {
      console.log(`Navigating to Role Reveal: ${role} at ${viewport.width}`);
      await page.goto('http://localhost:5173/dev/screens');
      await page.waitForLoadState('networkidle');
      
      // Click the fixture
      const fixtureName = `Role Reveal: ${role}`;
      await page.locator(`button:has-text("${fixtureName}")`).first().click();
      
      // Wait for any animations
      await page.waitForTimeout(1000);
      
      const screenshotPath = path.join(ARTIFACT_DIR, `role_reveal_${role.toLowerCase()}_${viewport.width}.png`);
      await page.screenshot({ path: screenshotPath });
      console.log(`Saved ${screenshotPath}`);
    }
    await page.close();
  }
  
  await browser.close();
}

run().catch(console.error);
