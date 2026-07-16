import { chromium } from 'playwright';

async function run() {
  const browser = await chromium.launch();
  const context = await browser.newContext();
  const page = await context.newPage();
  
  async function checkFixture(fixtureName) {
    await page.goto(`http://localhost:5173/dev/screens`);
    await page.waitForTimeout(500);
    await page.click(`text="${fixtureName}"`);
    await page.waitForTimeout(500);
    const html = await page.evaluate(() => document.body.outerHTML);
    
    // In our payload, p2 and p1 are mafia.
    // So "mafia", "doctor", "detective" should not be in the HTML if properly encapsulated.
    const hasMafia = html.toLowerCase().includes('mafia');
    const hasDoctor = html.toLowerCase().includes('doctor');
    const hasDetective = html.toLowerCase().includes('detective');
    
    if (hasMafia) {
      const idx = html.toLowerCase().indexOf('mafia');
      console.log(html.substring(Math.max(0, idx - 50), idx + 50));
    }
    
    console.log(`[${fixtureName}] mafia: ${hasMafia ? 1 : 0}, doctor: ${hasDoctor ? 1 : 0}, detective: ${hasDetective ? 1 : 0}`);
  }

  await checkFixture('Discussion: Default');
  await checkFixture('Voting: Default');
  
  await browser.close();
}

run().catch(console.error);
