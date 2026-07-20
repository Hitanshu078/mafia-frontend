import { chromium } from 'playwright';
import path from 'path';
import fs from 'fs';

const outDir = process.env.ARTIFACTS_DIR || path.join(process.cwd(), 'scripts/qa/e2e-out');
if (!fs.existsSync(outDir)) fs.mkdirSync(outDir, { recursive: true });

const BASE = 'https://mafia-frontend-five.vercel.app';

function sleep(ms) { return new Promise((r) => setTimeout(r, ms)); }

async function main() {
  const browser = await chromium.launch();
  const names = ['Host', 'Alice', 'Bob', 'Charlie', 'Diana'];
  const pages = [];
  const errors = [];

  for (const name of names) {
    const context = await browser.newContext();
    const page = await context.newPage();
    page.on('console', (msg) => {
      if (msg.type() === 'error') errors.push(`[${name}] console.error: ${msg.text()}`);
    });
    page.on('pageerror', (err) => errors.push(`[${name}] pageerror: ${err.message}`));
    page.on('requestfailed', (req) => errors.push(`[${name}] requestfailed: ${req.url()} — ${req.failure()?.errorText}`));
    pages.push(page);
  }

  const [host, alice, bob, charlie, diana] = pages;
  const joiners = [alice, bob, charlie, diana];

  console.log('--- Loading live frontend for all 5 players ---');
  await Promise.all(pages.map((p) => p.goto(BASE)));
  await sleep(1500);
  await host.screenshot({ path: path.join(outDir, 'prod-01-landing.png') });

  console.log('--- Host: Create Game (real socket to Railway backend) ---');
  await host.getByRole('button', { name: /create game/i }).click();
  await sleep(500);
  await host.getByPlaceholder('CODENAME').fill('Host');
  await host.getByRole('button', { name: /enter lobby/i }).click();
  await sleep(1500);
  await host.screenshot({ path: path.join(outDir, 'prod-02-hotroom-host.png') });

  const url = host.url();
  const match = url.match(/\/room\/([A-Z0-9]{5})/i);
  if (!match) {
    console.log('FAILED to reach /room — current URL:', url);
    console.log('\n=== Errors captured so far ===');
    console.log(errors.length === 0 ? '(none)' : errors.join('\n'));
    await browser.close();
    process.exit(1);
  }
  const roomCode = match[1].toUpperCase();
  console.log(`Room code: ${roomCode}`);

  console.log('--- Joiners: Join Game ---');
  for (const [i, p] of joiners.entries()) {
    await p.getByRole('button', { name: /join game/i }).click();
    await sleep(400);
    await p.getByLabel('Room code').fill(roomCode);
    await sleep(800);
    await p.getByRole('button', { name: /join game/i }).click();
    await sleep(800);
    await p.getByPlaceholder('CODENAME').fill(names[i + 1]);
    await p.getByRole('button', { name: /enter lobby/i }).click();
    await sleep(700);
  }

  await sleep(2000);
  await host.screenshot({ path: path.join(outDir, 'prod-03-hotroom-full.png') });
  await diana.screenshot({ path: path.join(outDir, 'prod-03-hotroom-diana.png') });

  const bodyText = await host.locator('body').innerText();
  const playerCountLine = bodyText.split('\n').find((l) => /Players/i.test(l));
  console.log('Player count seen by host:', playerCountLine);

  console.log('--- Host: Start Game ---');
  await host.getByRole('button', { name: /start game/i }).click();

  console.log('--- Waiting through countdown + role reveal (~35s) ---');
  await sleep(12000);
  await host.screenshot({ path: path.join(outDir, 'prod-04-countdown-or-later.png') });
  await sleep(20000);
  await host.screenshot({ path: path.join(outDir, 'prod-05-role-reveal-host.png') });
  await alice.screenshot({ path: path.join(outDir, 'prod-05-role-reveal-alice.png') });

  console.log('--- Waiting for night phase ---');
  await sleep(6000);
  await host.screenshot({ path: path.join(outDir, 'prod-06-night-host.png') });
  await alice.screenshot({ path: path.join(outDir, 'prod-06-night-alice.png') });

  console.log('--- Waiting for dawn + discussion ---');
  await sleep(14000);
  await host.screenshot({ path: path.join(outDir, 'prod-07-dawn-or-discussion.png') });

  console.log('\n=== Console/page/network errors captured ===');
  console.log(errors.length === 0 ? '(none)' : errors.join('\n'));

  await browser.close();
  console.log('\nDone. Screenshots written to', outDir);
}

main().catch((e) => {
  console.error('LIVE E2E TEST FAILED:', e);
  process.exit(1);
});
