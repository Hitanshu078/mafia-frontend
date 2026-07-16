import { chromium, devices } from 'playwright';
import path from 'path';
import fs from 'fs';

const outDir = process.env.ARTIFACTS_DIR || path.join(process.cwd(), 'scripts/qa/e2e-out');
if (!fs.existsSync(outDir)) fs.mkdirSync(outDir, { recursive: true });

const BASE = 'http://localhost:5173/dev/screens';
function sleep(ms) { return new Promise((r) => setTimeout(r, ms)); }

const FIXTURES_TO_CHECK = [
    'Voting: Default',
    'Spectator: Default',
];

async function main() {
    const browser = await chromium.launch();
    const context = await browser.newContext({ ...devices['iPhone 13'] });
    const page = await context.newPage();
    const errors = [];
    page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
    page.on('pageerror', (e) => errors.push(`pageerror: ${e.message}`));

    await page.goto(BASE);
    await sleep(500);

    for (const name of FIXTURES_TO_CHECK) {
        const button = page.getByText(name, { exact: true });
        if (await button.count() === 0) {
            console.log(`SKIP (not found): ${name}`);
            continue;
        }
        await button.click();
        await sleep(500);
        await page.evaluate(() => window.scrollTo(0, 0));
        await sleep(200);
        const safeName = name.replace(/[^a-z0-9]+/gi, '-').toLowerCase();
        await page.screenshot({ path: path.join(outDir, `fixture-${safeName}.png`) });
        console.log(`Captured: ${name}`);
        await page.getByText('Back to Index').click();
        await sleep(400);
    }

    console.log('\n=== Console/page errors ===');
    console.log(errors.length === 0 ? '(none)' : errors.join('\n'));

    await browser.close();
}

main().catch((e) => { console.error('FAILED:', e); process.exit(1); });
