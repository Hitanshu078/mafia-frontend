import { chromium } from 'playwright';

async function run() {
  const browser = await chromium.launch();
  const context = await browser.newContext();
  const page = await context.newPage();
  
  async function snap(name, width) {
    await page.setViewportSize({ width, height: 812 });
    await page.screenshot({ path: `screenshots/${name}_${width}.png` });
    console.log(`Saved screenshots/${name}_${width}.png`);
  }

  for (const width of [320, 375]) {
    await page.setViewportSize({ width, height: 812 });
    await page.goto('http://localhost:5173/dev/screens');
    await page.waitForTimeout(500);
    
    // Go to Hot Room
    await page.click('text="Hot Room: 12-char names"');
    await page.waitForTimeout(500);

    // Hide dev harness back button
    await page.evaluate(() => {
      const devBtn = document.querySelector('.z-\\[9999\\]');
      if (devBtn) devBtn.style.display = 'none';
    });
    
    // 1. Settings
    await page.click('button:has(.lucide-menu)'); // Hamburger
    await page.waitForTimeout(500);
    await page.click('text="Room Settings"');
    await page.waitForTimeout(500);
    await snap('overlay_settings', width);
    // Close settings
    await page.click('text="Close"');
    await page.waitForTimeout(500);
    
    // 2. Rules
    await page.click('button:has(.lucide-menu)'); // Hamburger
    await page.waitForTimeout(500);
    await page.click('text="How to Play"');
    await page.waitForTimeout(500);
    await snap('overlay_rules', width);
    // Close rules
    await page.click('text="Understood"');
    await page.waitForTimeout(500);
    
    // 3. QR Code
    await page.evaluate(() => {
      const chip = Array.from(document.querySelectorAll('.cursor-pointer')).find(el => el.textContent.includes('Players') === false);
      if (chip) chip.click();
    });
    await page.waitForTimeout(500);
    await snap('overlay_qr', width);
    // Close QR
    await page.click('text="Close"');
    await page.waitForTimeout(500);
    
    // 4. Kick Confirm
    // Click the kick button (the little X on the first non-host player card)
    await page.evaluate(() => {
      const buttons = Array.from(document.querySelectorAll('button'));
      const kickBtn = buttons.find(b => b.querySelector('svg') && b.className.includes('text-mafia-crimson'));
      if (kickBtn) kickBtn.click();
    });
    await page.waitForTimeout(500);
    await snap('overlay_kick', width);
    // Close Kick
    await page.click('text="Cancel"');
    await page.waitForTimeout(500);
  }

  await browser.close();
}

run().catch(console.error);
