import { chromium } from 'playwright';
import fs from 'node:fs';

const outDir = '/tmp/rec';
fs.rmSync(outDir, { recursive: true, force: true });

const browser = await chromium.launch();
const ctx = await browser.newContext({
  viewport: { width: 1280, height: 720 },
  deviceScaleFactor: 1,
  recordVideo: { dir: outDir, size: { width: 1280, height: 720 } },
});
const page = await ctx.newPage();

await page.addInitScript(() => {
  const mk = () => {
    if (document.getElementById('__cur')) return;
    const c = document.createElement('div');
    c.id = '__cur';
    c.style.cssText = 'position:fixed;left:0;top:0;width:18px;height:18px;border-radius:50%;background:rgba(15,118,110,.9);box-shadow:0 0 0 4px rgba(15,118,110,.25);z-index:2147483647;pointer-events:none;transform:translate(-50%,-50%);transition:opacity .2s';
    const bar = document.createElement('div');
    bar.id = '__cap';
    bar.style.cssText = 'position:fixed;left:0;right:0;bottom:0;padding:18px 28px;font:600 20px/1.35 ui-sans-serif,system-ui,Arial;color:#f0fdfa;background:linear-gradient(to top,rgba(4,33,28,.92),rgba(4,33,28,.75));z-index:2147483646;text-align:center;letter-spacing:.01em';
    document.body.appendChild(c);
    document.body.appendChild(bar);
    window.__cap = (txt) => { bar.textContent = txt; };
    document.addEventListener('mousemove', (e) => {
      c.style.left = e.clientX + 'px';
      c.style.top = e.clientY + 'px';
    }, true);
  };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', mk);
  else mk();
});

const wait = (ms) => page.waitForTimeout(ms);
const cap = (t) => page.evaluate((x) => window.__cap(x), t);
const moveTo = async (locator) => {
  const box = await locator.boundingBox();
  if (!box) return;
  await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2, { steps: 18 });
  await wait(350);
};
const clickIt = async (locator) => { await moveTo(locator); await locator.click(); };

await page.goto('http://localhost:4173/index.html');
await wait(1200);

await cap('Waqt — meeting times that respect prayer');
await page.mouse.move(640, 300, { steps: 20 });
await wait(2600);

await cap('Prayer times computed on the device — 98 cities, no API, no server');
await moveTo(page.locator('.prayers'));
await wait(2600);

await cap('Add a colleague, and the shared windows recompute across time zones');
await clickIt(page.getByRole('button', { name: /Add person/ }));
await wait(700);
await page.selectOption('select[id^="city-"] >> nth=1', 'london');
await wait(1800);
await moveTo(page.locator('.person >> nth=1'));
await wait(1600);

await cap('Every slot shows each person’s own local time');
await page.evaluate(() => document.querySelector('.results')?.scrollIntoView({ behavior: 'smooth', block: 'start' }));
await wait(1200);
await moveTo(page.locator('.slot >> nth=0'));
await wait(900);
await moveTo(page.locator('.slot >> nth=2'));
await wait(1600);

await cap('Check any time before you book it');
const check = page.locator('#check');
await clickIt(check);
await check.type('11:55', { delay: 120 });
await wait(1800);

await cap('A calendar file for the slot you pick');
await clickIt(page.getByRole('button', { name: /Add to calendar/ }).first());
await wait(1600);

await cap('English and Arabic, with full right-to-left layout');
await clickIt(page.getByRole('button', { name: 'العربية' }));
await wait(2200);

await cap('Share the whole plan as a link — no account, nothing stored');
await page.getByRole('button', { name: 'English' }).click();
await wait(600);
await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
await wait(800);
await moveTo(page.getByRole('button', { name: /Share this plan/ }));
await wait(1800);

await cap('Built for the AWS Amplify “Amplify Your Ideas” competition');
await page.evaluate(() => window.scrollTo(0, 0));
await wait(3000);

const video = page.video();
await ctx.close();
await browser.close();
const path = await video.path();
fs.copyFileSync(path, '/downloads/waqt-demo-raw.webm');
console.log('saved', '/downloads/waqt-demo-raw.webm', fs.statSync('/downloads/waqt-demo-raw.webm').size);
