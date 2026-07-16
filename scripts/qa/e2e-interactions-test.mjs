import { chromium } from 'playwright';
import path from 'path';
import fs from 'fs';

const outDir = process.env.ARTIFACTS_DIR || path.join(process.cwd(), 'scripts/qa/e2e-out');
if (!fs.existsSync(outDir)) fs.mkdirSync(outDir, { recursive: true });

const BASE = 'http://localhost:5173';
function sleep(ms) { return new Promise(r => setTimeout(r, ms)); }

async function joinAs(page, name, roomCode) {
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
}

async function main() {
  const browser = await chromium.launch();
  const errors = [];
  const mkPage = async (name) => {
    const ctx = await browser.newContext();
    const p = await ctx.newPage();
    p.on('console', (m) => { if (m.type() === 'error') errors.push(`[${name}] ${m.text()}`); });
    p.on('pageerror', (e) => errors.push(`[${name}] pageerror: ${e.message}`));
    return p;
  };

  const host = await mkPage('Host');
  await joinAs(host, 'Host', null);
  const url = host.url();
  const roomCode = url.match(/\/room\/([A-Z0-9]{5})/i)[1].toUpperCase();
  console.log('Room:', roomCode);

  const alice = await mkPage('Alice');
  const bob = await mkPage('Bob');
  const charlie = await mkPage('Charlie');
  const toKick = await mkPage('KickMe');
  await joinAs(alice, 'Alice', roomCode);
  await joinAs(bob, 'Bob', roomCode);
  await joinAs(charlie, 'Charlie', roomCode);
  await joinAs(toKick, 'KickMe', roomCode);
  await sleep(1000);

  // --- Test kick ---
  console.log('--- Testing kick ---');
  const kickMeCard = host.locator('span', { hasText: 'KickMe' }).locator('..');
  const kickBtn = kickMeCard.getByRole('button', { name: 'Kick' });
  await kickBtn.click({ timeout: 5000 });
  await sleep(300);
  await host.getByRole('dialog').getByRole('button', { name: /^kick$/i }).click(); // confirm dialog
  await sleep(800);
  const kickedUrl = toKick.url();
  console.log('  KickMe url after kick attempt:', kickedUrl);

  // Re-add a 5th player since KickMe left
  const diana = await mkPage('Diana');
  await joinAs(diana, 'Diana', roomCode);
  await sleep(800);
  await host.screenshot({ path: path.join(outDir, 'int-01-after-kick.png') });

  // --- Test settings save ---
  console.log('--- Testing settings ---');
  await host.locator('button:has(svg)').first().click(); // hamburger menu
  await sleep(300);
  await host.getByRole('button', { name: /room settings/i }).click();
  await sleep(300);
  await host.screenshot({ path: path.join(outDir, 'int-02-settings.png') });
  await host.getByRole('button', { name: /^save$/i }).click();
  await sleep(300);

  // --- Start game, do a night action ---
  console.log('--- Starting game ---');
  await host.getByRole('button', { name: /start game/i }).click();
  await sleep(11500); // countdown
  await sleep(20500); // role reveal grace

  const pages = { Host: host, Alice: alice, Bob: bob, Charlie: charlie, Diana: diana };
  let mafiaPage = null;
  let mafiaName = null;
  for (const [name, p] of Object.entries(pages)) {
    const text = await p.locator('body').innerText();
    if (/WHO DIES/i.test(text)) { mafiaPage = p; mafiaName = name; }
  }
  console.log('Mafia player is:', mafiaName);

  if (mafiaPage) {
    const others = Object.entries(pages).filter(([n]) => n !== mafiaName);
    const [targetName, targetPage] = others[0];
    console.log('Mafia targeting:', targetName);
    await mafiaPage.getByText(targetName, { exact: true }).click();
    await sleep(300);
    await mafiaPage.screenshot({ path: path.join(outDir, 'int-03-mafia-selected.png') });
    await mafiaPage.getByRole('button', { name: /confirm target/i }).click();
    await sleep(500);
    await mafiaPage.screenshot({ path: path.join(outDir, 'int-04-mafia-confirmed.png') });
    const confirmedText = await mafiaPage.locator('body').innerText();
    console.log('Mafia page shows "Confirmed":', /confirmed/i.test(confirmedText));
  }

  // Wait for night to resolve (doctor/detective bots don't act -> full night timer ~10s from settings we set: nightTimer default 10s unless changed)
  await sleep(11000);
  await host.screenshot({ path: path.join(outDir, 'int-05-dawn.png') });

  console.log('\n=== Console/page errors ===');
  console.log(errors.length === 0 ? '(none)' : errors.join('\n'));

  await browser.close();
  console.log('Done.');
}

main().catch((e) => { console.error('FAILED:', e); process.exit(1); });
