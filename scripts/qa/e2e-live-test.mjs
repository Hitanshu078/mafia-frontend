import { chromium } from 'playwright';
import path from 'path';

const outDir = process.env.ARTIFACTS_DIR || path.join(process.cwd(), 'scripts/qa/e2e-out');
import fs from 'fs';
if (!fs.existsSync(outDir)) fs.mkdirSync(outDir, { recursive: true });

const BASE = 'http://localhost:5173';

function sleep(ms) { return new Promise(r => setTimeout(r, ms)); }

async function main() {
  const browser = await chromium.launch();
  const names = ['Host', 'Alice', 'Bob', 'Charlie', 'Diana'];
  const contexts = [];
  const pages = [];
  const errors = [];

  for (const name of names) {
    const context = await browser.newContext();
    const page = await context.newPage();
    page.on('console', (msg) => {
      if (msg.type() === 'error') errors.push(`[${name}] console.error: ${msg.text()}`);
    });
    page.on('pageerror', (err) => errors.push(`[${name}] pageerror: ${err.message}`));
    contexts.push(context);
    pages.push(page);
  }

  const [host, alice, bob, charlie, diana] = pages;
  const joiners = [alice, bob, charlie, diana];

  console.log('--- Loading landing page for all players ---');
  await Promise.all(pages.map(p => p.goto(BASE)));
  await sleep(800);
  await host.screenshot({ path: path.join(outDir, '01-landing.png') });

  console.log('--- Host: Create Game ---');
  await host.getByRole('button', { name: /create game/i }).click();
  await sleep(500);
  await host.screenshot({ path: path.join(outDir, '02-name-entry.png') });
  await host.getByPlaceholder('CODENAME').fill('Host');
  await host.getByRole('button', { name: /enter lobby/i }).click();
  await sleep(1000);
  await host.screenshot({ path: path.join(outDir, '03-hotroom-host.png') });

  const url = host.url();
  const match = url.match(/\/room\/([A-Z0-9]{5})/i);
  if (!match) throw new Error(`Host did not land on /room/:code — url was ${url}`);
  const roomCode = match[1].toUpperCase();
  console.log(`Room code: ${roomCode}`);

  console.log('--- Joiners: Join Game ---');
  for (const [i, p] of joiners.entries()) {
    await p.getByRole('button', { name: /join game/i }).click();
    await sleep(300);
    await p.getByLabel('Room code').fill(roomCode);
    await sleep(600);
    await p.getByRole('button', { name: /join game/i }).click();
    await sleep(600);
    await p.getByPlaceholder('CODENAME').fill(names[i + 1]);
    await p.getByRole('button', { name: /enter lobby/i }).click();
    await sleep(500);
  }

  await sleep(1500);
  await host.screenshot({ path: path.join(outDir, '04-hotroom-full.png') });
  await diana.screenshot({ path: path.join(outDir, '04-hotroom-diana.png') });

  console.log('--- Host: Start Game ---');
  await host.getByRole('button', { name: /start game/i }).click();

  console.log('--- Waiting through countdown + role reveal (~35s) ---');
  await sleep(12000);
  await host.screenshot({ path: path.join(outDir, '05-countdown-host.png') });
  await sleep(20000);
  await host.screenshot({ path: path.join(outDir, '06-role-reveal-host.png') });
  await alice.screenshot({ path: path.join(outDir, '06-role-reveal-alice.png') });

  console.log('--- Waiting for night phase ---');
  await sleep(6000);
  await host.screenshot({ path: path.join(outDir, '07-night-host.png') });
  await alice.screenshot({ path: path.join(outDir, '07-night-alice.png') });

  console.log('--- Waiting for dawn + discussion ---');
  await sleep(14000);
  await host.screenshot({ path: path.join(outDir, '08-dawn-or-discussion-host.png') });

  console.log('\n=== Console/page errors captured ===');
  if (errors.length === 0) console.log('(none)');
  else errors.forEach(e => console.log(e));

  await browser.close();
  console.log('\nDone. Screenshots written to', outDir);
}

main().catch((e) => {
  console.error('E2E TEST FAILED:', e);
  process.exit(1);
});
