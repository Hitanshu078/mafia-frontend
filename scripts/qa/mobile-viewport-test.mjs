import { chromium, devices } from 'playwright';
import path from 'path';
import fs from 'fs';

const outDir = process.env.ARTIFACTS_DIR || path.join(process.cwd(), 'scripts/qa/e2e-out');
if (!fs.existsSync(outDir)) fs.mkdirSync(outDir, { recursive: true });

const BASE = 'http://localhost:5173';
function sleep(ms) { return new Promise((r) => setTimeout(r, ms)); }

async function joinAs(browser, name, roomCode) {
    const context = await browser.newContext({ ...devices['iPhone 13'] });
    const page = await context.newPage();
    const errors = [];
    page.on('console', (m) => { if (m.type() === 'error') errors.push(`[${name}] ${m.text()}`); });
    page.on('pageerror', (e) => errors.push(`[${name}] pageerror: ${e.message}`));

    await page.goto(BASE);
    await sleep(400);
    if (roomCode) {
        await page.getByRole('button', { name: /join game/i }).click();
        await sleep(300);
        await page.getByLabel('Room code').fill(roomCode);
        await sleep(600);
        await page.getByRole('button', { name: /join game/i }).click();
        await sleep(600);
    } else {
        await page.getByRole('button', { name: /create game/i }).click();
        await sleep(400);
    }
    await page.getByPlaceholder('CODENAME').fill(name);
    await page.getByRole('button', { name: /enter lobby/i }).click();
    await sleep(700);
    return { page, errors };
}

async function main() {
    const browser = await chromium.launch();
    const allErrors = [];

    console.log('--- iPhone 13 viewport (390x844): Landing ---');
    const landingCtx = await browser.newContext({ ...devices['iPhone 13'] });
    const landingPage = await landingCtx.newPage();
    await landingPage.goto(BASE);
    await sleep(500);
    await landingPage.screenshot({ path: path.join(outDir, 'mobile-01-landing.png') });

    console.log('--- Create + join 5 players at mobile viewport ---');
    const { page: host, errors: hostErrors } = await joinAs(browser, 'Host', null);
    allErrors.push(...hostErrors);
    const url = host.url();
    const roomCode = url.match(/\/room\/([A-Z0-9]{5})/i)[1].toUpperCase();
    console.log('Room:', roomCode);
    await host.screenshot({ path: path.join(outDir, 'mobile-02-hotroom-host.png') });

    const others = [];
    for (const name of ['Alice', 'Bob', 'Charlie', 'Diana']) {
        const { page, errors } = await joinAs(browser, name, roomCode);
        others.push(page);
        allErrors.push(...errors);
    }
    await sleep(1000);
    await host.screenshot({ path: path.join(outDir, 'mobile-03-hotroom-full.png') });

    // Open the hamburger menu + settings + kick dialog to check overlay layout at mobile width.
    await host.locator('button:has(svg)').first().click();
    await sleep(300);
    await host.screenshot({ path: path.join(outDir, 'mobile-04-menu.png') });
    await host.getByRole('button', { name: /room settings/i }).click();
    await sleep(300);
    await host.screenshot({ path: path.join(outDir, 'mobile-05-settings.png') });
    await host.getByRole('button', { name: /cancel/i }).click();
    await sleep(200);

    console.log('--- Start game, capture countdown/role_reveal/night/discussion ---');
    await host.getByRole('button', { name: /start game/i }).click();
    await sleep(3000);
    await host.screenshot({ path: path.join(outDir, 'mobile-06-countdown.png') });
    await sleep(9000);
    await host.screenshot({ path: path.join(outDir, 'mobile-07-role-reveal.png') });
    await others[0].screenshot({ path: path.join(outDir, 'mobile-07-role-reveal-alice.png') });
    await sleep(20000);
    await host.screenshot({ path: path.join(outDir, 'mobile-08-night.png') });
    await others[0].screenshot({ path: path.join(outDir, 'mobile-08-night-alice.png') });
    await sleep(14000);
    await host.screenshot({ path: path.join(outDir, 'mobile-09-discussion.png') });

    console.log('\n=== Console/page errors ===');
    console.log(allErrors.length === 0 ? '(none)' : allErrors.join('\n'));

    await browser.close();
    console.log('Done. Screenshots in', outDir);
}

main().catch((e) => { console.error('FAILED:', e); process.exit(1); });
