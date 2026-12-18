import { chromium } from 'playwright';
import fs from 'node:fs';

const outDir = '/tmp/rec2';
fs.rmSync(outDir, { recursive: true, force: true });
const browser = await chromium.launch();
const ctx = await browser.newContext({ viewport: { width: 1280, height: 720 }, recordVideo: { dir: outDir, size: { width: 1280, height: 720 } } });
const page = await ctx.newPage();

await page.addInitScript(() => {
  const mk = () => {
    if (document.getElementById('__cur')) return;
    const c = document.createElement('div');
    c.id = '__cur';
    c.style.cssText = 'position:fixed;left:-50px;top:-50px;width:18px;height:18px;border-radius:50%;background:rgba(15,118,110,.92);box-shadow:0 0 0 4px rgba(15,118,110,.22);z-index:2147483647;pointer-events:none;transform:translate(-50%,-50%)';
    const bar = document.createElement('div');
    bar.id = '__cap';
    bar.style.cssText = 'position:fixed;left:0;right:0;bottom:0;padding:16px 28px;font:600 19px/1.35 ui-sans-serif,system-ui,Arial;color:#f0fdfa;background:linear-gradient(to top,rgba(4,33,28,.94),rgba(4,33,28,.72));z-index:2147483646;text-align:center';
    const splash = document.createElement('div');
    splash.id = '__splash';
    splash.style.cssText = 'position:fixed;inset:0;display:grid;place-items:center;background:#04211c;color:#f0fdfa;pointer-events:none;z-index:2147483645;font:700 54px/1.2 ui-sans-serif,system-ui,Arial;text-align:center;transition:opacity .6s;padding:0 60px';
    document.body.appendChild(c); document.body.appendChild(bar); document.body.appendChild(splash);
    window.__cap = (t) => { bar.textContent = t; };
    window.__splash = (html) => { splash.innerHTML = html; splash.style.opacity = '1'; };
    window.__hideSplash = () => { splash.style.opacity = '0'; setTimeout(() => { splash.style.display = 'none'; }, 700); };
    document.addEventListener('mousemove', (e) => { c.style.left = e.clientX + 'px'; c.style.top = e.clientY + 'px'; }, true);
  };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', mk); else mk();
});

const wait = (ms) => page.waitForTimeout(ms);
const cap = (t) => page.evaluate((x) => window.__cap(x), t);
const moveTo = async (l) => { const b = await l.boundingBox(); if (!b) return; await page.mouse.move(b.x + b.width / 2, b.y + b.height / 2, { steps: 16 }); await wait(300); };
const clickIt = async (l) => { await moveTo(l); await l.click(); };

await page.goto('http://localhost:4173/index.html');
await wait(900);
await page.evaluate(() => window.__splash('<div><div style="font-size:72px;letter-spacing:-.02em">Waqt</div><div style="font-size:26px;font-weight:500;color:#99f6e4;margin-top:14px">Meeting times that respect prayer</div></div>'));
await cap('');
await wait(3500);
await page.evaluate(() => window.__hideSplash());
await wait(600);

await cap('Prayer times computed on the device — 98 cities, no API, no server');
await moveTo(page.locator('.prayers'));
await wait(3600);

await cap('Add a colleague, and the shared windows recompute across time zones');
await clickIt(page.getByRole('button', { name: /Add person/ }));
await wait(600);
await page.selectOption('select[id^="city-"] >> nth=1', 'london');
await wait(1800);
await moveTo(page.locator('.person >> nth=1'));
await wait(1600);

await cap('Every slot shows each person’s own local time');
await page.evaluate(() => document.querySelector('.results')?.scrollIntoView({ behavior: 'smooth', block: 'start' }));
await wait(1200);
await moveTo(page.locator('.slot >> nth=0'));
await wait(600);
await moveTo(page.locator('.slot >> nth=2'));
await wait(1400);

await cap('Check any time before you book it');
const check = page.locator('#check');
await clickIt(check);
await check.type('11:55', { delay: 100 });
await wait(1600);

await cap('A calendar file for the slot you pick');
await clickIt(page.getByRole('button', { name: /Add to calendar/ }).first());
await wait(1200);

await cap('English and Arabic, with full right-to-left layout');
await clickIt(page.getByRole('button', { name: 'العربية' }));
await wait(2000);

await page.getByRole('button', { name: 'English' }).click();
await wait(600);
await cap('One link carries the whole plan — no account, nothing stored');
await page.addStyleTag({ content: '.url{filter:blur(6px);opacity:.35}' });
await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
await wait(1500);

await page.evaluate(() => window.__splash('<div><div style="font-size:46px">github.com/AlyBama/waqt</div><div style="font-size:22px;font-weight:500;color:#99f6e4;margin-top:16px">Entry for the AWS Amplify “Amplify Your Ideas” competition</div></div>'));
await wait(4200);

const video = page.video();
await ctx.close();
await browser.close();
fs.copyFileSync(await video.path(), '/downloads/waqt-demo-v2.webm');
console.log('ok', fs.statSync('/downloads/waqt-demo-v2.webm').size);
