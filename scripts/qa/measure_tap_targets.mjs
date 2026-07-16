import { chromium } from 'playwright';

async function run() {
  const browser = await chromium.launch();
  const context = await browser.newContext();
  const page = await context.newPage();
  
  await page.setViewportSize({ width: 375, height: 812 });
  
  async function measureFixture(fixtureName) {
    await page.goto(`http://localhost:5173/dev/screens`);
    await page.waitForTimeout(500);
    await page.click(`text="${fixtureName}"`);
    await page.waitForTimeout(500);
    
    const buttons = await page.$$('button');
    let allValid = true;
    for (const btn of buttons) {
      const text = await btn.innerText();
      if (text.includes('Back to Index')) continue;
      
      const box = await btn.boundingBox();
      if (box) {
        if (box.height < 44 || box.width < 44) {
          console.log(`[${fixtureName}] FAIL: Button tap target is ${box.width}x${box.height} (Text: ${text.trim()})`);
          allValid = false;
        }
      }
    }
    
    if (allValid) {
      console.log(`[${fixtureName}] PASS: All buttons >= 44x44`);
    }
  }

  await measureFixture('Landing: Default');
  await measureFixture('Hot Room: 3 Players');
  await measureFixture('Voting: Default');
  
  await browser.close();
}

run().catch(console.error);
