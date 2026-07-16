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

  // Helper to take screenshot and measure root length
  async function capture(name, width, height, route) {
    await page.setViewportSize({ width, height });
    await page.goto(`http://localhost:5173${route}`);
    // Wait for react to render
    await page.waitForTimeout(1000);
    const rootLength = await page.evaluate(() => document.getElementById('root')?.innerHTML.length || 0);
    const filepath = path.join(outDir, `${name}.png`);
    await page.screenshot({ path: filepath, fullPage: false });
    console.log(`[${name}] Root Length: ${rootLength}, Saved: ${filepath}`);
    return { name, rootLength, filepath };
  }

  console.log('Capturing Hot Room...');
  await capture('hot_room_375', 375, 812, '/dev/screens');
  await capture('hot_room_320', 320, 812, '/dev/screens');

  // Let's capture the newly created screens too by clicking the buttons in DevScreens!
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

  console.log('Capturing new Landing screens...');
  await captureFixture('Landing: Default', 'landing_default_375', 375, 812);
  await captureFixture('Landing: Returning Session', 'landing_returning_375', 375, 812);
  await captureFixture('Landing: Browser Incompatible', 'landing_incompatible_375', 375, 812);
  await captureFixture('Landing: Reduced Motion', 'landing_reduced_375', 375, 812);

  await captureFixture('Landing: Default', 'landing_default_320', 320, 812);
  await captureFixture('Landing: Returning Session', 'landing_returning_320', 320, 812);
  await captureFixture('Landing: Browser Incompatible', 'landing_incompatible_320', 320, 812);
  await captureFixture('Landing: Reduced Motion', 'landing_reduced_320', 320, 812);

  await captureFixture('Code Entry: Empty', 'code_empty_375', 375, 812);
  await captureFixture('Code Entry: Validating', 'code_validating_375', 375, 812);
  await captureFixture('Code Entry: Error', 'code_error_375', 375, 812);
  await captureFixture('Code Entry: Scanner', 'code_scanner_375', 375, 812);

  await captureFixture('Code Entry: Empty', 'code_empty_320', 320, 812);
  await captureFixture('Code Entry: Validating', 'code_validating_320', 320, 812);
  await captureFixture('Code Entry: Error', 'code_error_320', 320, 812);
  await captureFixture('Code Entry: Scanner', 'code_scanner_320', 320, 812);

  await captureFixture('Name Entry: Default', 'name_default_375', 375, 812);
  await captureFixture('Name Entry: Error', 'name_error_375', 375, 812);
  await captureFixture('Name Entry: Default', 'name_default_320', 320, 812);
  await captureFixture('Name Entry: Error', 'name_error_320', 320, 812);

  console.log('Capturing Countdown screens...');
  await captureFixture('Countdown: 10s (Countdown)', 'countdown_10s_375', 375, 812);
  await captureFixture('Countdown: 5s (Welcome)', 'countdown_5s_375', 375, 812);
  await captureFixture('Countdown: 1s (Hide)', 'countdown_1s_375', 375, 812);
  await captureFixture('Countdown: 10s (Countdown)', 'countdown_10s_320', 320, 812);
  await captureFixture('Countdown: 5s (Welcome)', 'countdown_5s_320', 320, 812);
  await captureFixture('Countdown: 1s (Hide)', 'countdown_1s_320', 320, 812);

  console.log('Capturing Role Reveal screens...');
  await captureFixture('Role Reveal: Mafia', 'role_mafia_375', 375, 812);
  await captureFixture('Role Reveal: Mafia (2 Mafia)', 'role_mafia_2_375', 375, 812);
  await captureFixture('Role Reveal: Mafia (3 Mafia)', 'role_mafia_3_375', 375, 812);
  await captureFixture('Role Reveal: Doctor', 'role_doctor_375', 375, 812);
  await captureFixture('Role Reveal: Detective', 'role_detective_375', 375, 812);
  await captureFixture('Role Reveal: Villager', 'role_villager_375', 375, 812);
  await captureFixture('Role Reveal: Mafia (Ack)', 'role_mafia_ack_375', 375, 812);

  await captureFixture('Role Reveal: Mafia', 'role_mafia_320', 320, 812);
  await captureFixture('Role Reveal: Mafia (2 Mafia)', 'role_mafia_2_320', 320, 812);
  await captureFixture('Role Reveal: Mafia (3 Mafia)', 'role_mafia_3_320', 320, 812);
  await captureFixture('Role Reveal: Doctor', 'role_doctor_320', 320, 812);
  await captureFixture('Role Reveal: Detective', 'role_detective_320', 320, 812);
  await captureFixture('Role Reveal: Villager', 'role_villager_320', 320, 812);
  await captureFixture('Role Reveal: Mafia (Ack)', 'role_mafia_ack_320', 320, 812);

  console.log('Capturing Night screens...');
  const nightFixtures = [
    { name: 'Night: Mafia', slug: 'night_mafia' },
    { name: 'Night: Mafia selected', slug: 'night_mafia_selected' },
    { name: 'Night: Mafia confirmed', slug: 'night_mafia_confirmed' },
    { name: 'Night: Doctor', slug: 'night_doctor' },
    { name: 'Night: Doctor selected', slug: 'night_doctor_selected' },
    { name: 'Night: Doctor confirmed', slug: 'night_doctor_confirmed' },
    { name: 'Night: Doctor protected', slug: 'night_doctor_protected' },
    { name: 'Night: Detective', slug: 'night_detective' },
    { name: 'Night: Detective selected', slug: 'night_detective_selected' },
    { name: 'Night: Detective result_mafia', slug: 'night_detective_result_mafia' },
    { name: 'Night: Detective result_innocent', slug: 'night_detective_result_innocent' },
    { name: 'Night: Villager', slug: 'night_villager' }
  ];

  for (const f of nightFixtures) {
    await captureFixture(f.name, `${f.slug}_375`, 375, 812);
    await captureFixture(f.name, `${f.slug}_320`, 320, 812);
  }

  console.log('Capturing Phase B screens...');
  const phaseBFixtures = [
    { name: 'Dawn: Kill', slug: 'dawn_kill' },
    { name: 'Dawn: Saved', slug: 'dawn_saved' },
    { name: 'Dawn: Peaceful', slug: 'dawn_peaceful' },
    { name: 'Discussion: Default', slug: 'discussion_default' },
    { name: 'Voting: Default', slug: 'voting_default' },
    { name: 'Voting: Full', slug: 'voting_full' },
    { name: 'Vote Results: Guilty', slug: 'vote_results_guilty' },
    { name: 'Vote Results: Tie', slug: 'vote_results_tie' },
    { name: 'Vote Results: Abstained', slug: 'vote_results_abstained' },
    { name: 'Game Over: Town Wins', slug: 'game_over_town' },
    { name: 'Game Over: Mafia Wins', slug: 'game_over_mafia' },
    { name: 'Spectator: Default', slug: 'spectator_default' },
    { name: 'Overlays: Default', slug: 'overlays_default' }
  ];

  for (const f of phaseBFixtures) {
    await captureFixture(f.name, `${f.slug}_375`, 375, 812);
    await captureFixture(f.name, `${f.slug}_320`, 320, 812);
  }

  await browser.close();
  console.log('Done.');
}

run().catch(console.error);
