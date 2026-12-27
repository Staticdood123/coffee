// Runs the guide in a real browser and checks it (needs Playwright):  node tools/check.mjs
import { createRequire } from 'node:module';
import { createServer } from 'node:http';
import { readFileSync, existsSync, mkdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
const { chromium } = createRequire(import.meta.url)('playwright');
const ROOT = fileURLToPath(new URL('..', import.meta.url));
const SHOTS = process.env.SHOTS;
let bad = 0;
const ok = (c, m, extra = '') => { if (!c) bad++; console.log((c ? 'ok   ' : 'FAIL ') + m + (c ? '' : '  ' + extra)); };
// Sections don't share anything, so they run side by side, each with its own server.
// Playwright's waitForFunction doesn't wait for async answers, so poll by hand.
const until = async (p, fn) => { for (let i = 0; i < 200; i++) { if (await p.evaluate(fn)) return; await new Promise((d) => setTimeout(d, 50)); } throw new Error('timed out waiting'); };
const jobs = [];
const section = (fn) => jobs.push(serve().then(async (s) => { try { await fn(s); } catch (e) { ok(false, 'section crashed', e.stack); } s.close(); }));

const types = { html: 'text/html', js: 'text/javascript', png: 'image/png', webmanifest: 'application/manifest+json' };
async function serve() {
  const s = { patch: (f, body) => body, hits: [] };
  const server = createServer((q, r) => {
    const path = new URL(q.url, 'http://x').pathname; s.hits.push(path);
    const f = path.startsWith('/coffee/') ? path.slice(8) || 'index.html' : null;
    if (!f || f.includes('..') || !existsSync(ROOT + f)) { r.writeHead(404); return r.end(); }
    r.writeHead(200, { 'content-type': types[f.split('.').pop()] || 'text/plain', 'cache-control': 'max-age=600' });
    r.end(s.patch(f, readFileSync(ROOT + f)));
  });
  await new Promise((d) => server.listen(0, d));
  s.URL0 = `http://localhost:${server.address().port}/coffee/`; s.drop = () => server.closeAllConnections();
  s.close = () => { server.closeAllConnections(); server.close(); };
  return s;
}
const b = await chromium.launch();
const watch = (p, errs) => { p.on('pageerror', (e) => errs.push(e.message)); p.on('console', (m) => m.type() === 'error' && errs.push(m.text())); };

const html = readFileSync(ROOT + 'index.html', 'utf8');
const ids = [...html.matchAll(/ class="view[^"]*" id="([^"]+)"/g)].map((m) => m[1]);
const allIds = [...html.matchAll(/ id="([^"]+)"/g)].map((m) => m[1]);
ok(new Set(allIds).size === allIds.length, 'no duplicate ids');
const links = [...html.matchAll(/href="#([^"]+)"/g)].map((m) => m[1]);
ok(links.every((l) => ids.includes(l)), 'every in-page link has a target');
ok(!/(src|href)="(https?:|\/)/.test(html), 'only relative paths');

// Layout
for (const w of [320, 375, 430]) section(async ({ URL0 }) => {
  const c = await b.newContext({ viewport: { width: w, height: w === 320 ? 568 : 812 }, deviceScaleFactor: 2, hasTouch: true, isMobile: true });
  const p = await c.newPage(); const errs = [], outside = [];
  watch(p, errs); p.on('request', (r) => { if (!r.url().startsWith(URL0)) outside.push(r.url()); });
  await p.goto(URL0);
  const issues = [];
  for (const id of ids) {
    await p.evaluate((i) => { location.hash = i; }, id); await p.waitForTimeout(30);
    issues.push(...await p.evaluate((id) => {
      const v = document.querySelector('.view.on'), out = [], W = document.documentElement.clientWidth;
      if (v.id !== id) out.push(id + ' did not open');
      v.querySelectorAll('details').forEach((d) => { d.open = true; });
      if (document.documentElement.scrollWidth > W) out.push(id + ' scrolls sideways');
      for (const e of v.querySelectorAll('*')) { const r = e.getBoundingClientRect(); if (r.width && (r.right > W + 0.5 || r.left < -0.5)) { out.push(id + ' overflow ' + e.tagName + ' ' + e.textContent.slice(0, 30)); break; } }
      for (const e of document.querySelectorAll('.view.on button,.view.on .btn,.view.on .row,.view.on summary,.view.on label,.tabbar a')) { const r = e.getBoundingClientRect(); if (r.width && r.height < 47.5) out.push(id + ' small target ' + e.textContent + r.height); }
      for (const e of v.querySelectorAll('.steps>li')) if (parseFloat(getComputedStyle(e).fontSize) < 19) out.push(id + ' small step');
      for (const li of v.querySelectorAll('.count li')) if (parseFloat(getComputedStyle(li).paddingLeft) < 24) { out.push(id + ' numbers overlap text'); break; }
      for (const a of v.querySelectorAll('main a')) { const r = a.getClientRects()[0]; if (r && r.height < 47) out.push(id + ' small link ' + a.textContent + r.height); }
      scrollTo(0, 1e6);
      const last = Math.max(...[...v.querySelectorAll('p,li,a,button,div')].filter((e) => e.offsetParent && !e.closest('.bar')).map((e) => e.getBoundingClientRect().bottom));
      if (last > document.querySelector('.tabbar').getBoundingClientRect().top) out.push(id + ' ends under the tab bar');
      return out;
    }, id));
    if (SHOTS) { mkdirSync(SHOTS, { recursive: true }); await p.evaluate(() => scrollTo(0, 0)); await p.screenshot({ path: `${SHOTS}/${w}-${id}.png` }); if (w === 375) await p.screenshot({ path: `${SHOTS}/full-${id}.png`, fullPage: true }); }
  }
  ok(!issues.length, `layout at ${w}px, ${ids.length} screens`, issues.join('; '));
  ok(!errs.length, `no errors at ${w}px`, errs.join('; ')); ok(!outside.length, `no outside requests at ${w}px`, outside.join());
  await c.close();
});

// Offline, in a subfolder
section(async (S) => { const { URL0 } = S;
  const c = await b.newContext({ viewport: { width: 375, height: 812 } }); const p = await c.newPage(); const errs = [], blocked = []; watch(p, errs);
  await p.goto(URL0);
  await p.locator('.offline').waitFor({ state: 'visible' });
  ok(true, '"Saved for offline" appears');
  const before = S.hits.length; await c.setOffline(true); S.drop();
  await p.reload(); await p.getByRole('link', { name: /Latte Espresso/ }).click();
  ok(await p.getByText('Turn the froth dial to').first().isVisible(), 'works after going offline and reloading');
  const p2 = await c.newPage(); await p2.goto(URL0 + 'index.html?x=1#descale'); ok(await p2.locator('#descale .steps').first().isVisible(), 'deep link opens offline');
  const files = await p2.evaluate(() => Promise.all(['./', './index.html', './manifest.webmanifest', './icon-180.png', './icon-192.png', './icon-512.png'].map((f) => fetch(f).then((r) => r.status))));
  ok(files.every((s) => s === 200), 'every file is served offline'); ok(S.hits.length === before, 'nothing reached the server while offline'); ok(!errs.length, 'no errors offline', errs.join());
  await c.setOffline(false);
  // A cleared copy comes back after one online visit
  await p2.evaluate(async () => { for (const n of await caches.keys()) await caches.delete(n); }); await p2.goto(URL0);
  await until(p2, async () => { const [n] = await caches.keys(); return n && (await (await caches.open(n)).keys()).length === 6; });
  await c.setOffline(true); await p2.reload(); ok(await p2.locator('#make').isVisible(), 'a cleared copy is saved again after one online visit'); await c.setOffline(false);
  // New version replaces the old one and leaves other sites' caches alone
  await p2.evaluate(() => caches.open('someone-elses-cache'));
  S.patch = (f, x) => f === 'sw.js' ? String(x).replace(/PREFIX \+ '\w+'/, "PREFIX + 'next'") : f === 'index.html' ? String(x).replace('What are you making?', 'NEW VERSION') : x;
  await p2.goto(URL0); await p2.evaluate(() => navigator.serviceWorker.getRegistration().then((r) => r.update()));
  await until(p2, async () => (await caches.keys()).sort().join() === 'coffee-guide-next,someone-elses-cache');
  await p2.reload(); ok(await p2.getByText('NEW VERSION').isVisible(), 'an update replaces the old copy and only our old cache');
  await c.close();
});
// Failed install must not claim to be saved
section(async (S) => { const { URL0 } = S;
  const c = await b.newContext(); const p = await c.newPage();
  await c.route('**/icon-512.png', (r) => r.fulfill({ status: 404 })); await p.goto(URL0); await p.waitForTimeout(1500);
  ok(!(await p.locator('.offline').isVisible()), 'no "Saved" label when a file is missing'); await c.close();
});
// No JavaScript
for (const local of [false, true]) section(async (S) => { const url = local ? 'file://' + ROOT + 'index.html' : S.URL0;
  const c = await b.newContext({ javaScriptEnabled: false, viewport: { width: 320, height: 640 } }); const p = await c.newPage(); await p.goto(url);
  const text = (await p.locator('main').innerText()).replace(/\s+/g, ' ');
  const want = html.slice(html.indexOf('<main>'), html.indexOf('</main>')).replace(/<p class="offline"[^]*?<\/p>/, '').replace(/<svg[^]*?<\/svg>/g, ' ').replace(/<[^>]+>/g, '\n').split('\n').map((x) => x.trim().replace(/\s+/g, ' ')).filter(Boolean);
  const missing = want.filter((x) => !text.includes(x));
  ok(!missing.length, `no JavaScript: all ${want.length} pieces of text show (${url.slice(0, 4)})`, missing.slice(0, 5).join('|'));
  ok(!(await p.locator('.tabbar').isVisible()) && !(await p.locator('button,input').count()), 'no dead controls without JavaScript');
  if (SHOTS) await p.screenshot({ path: `${SHOTS}/nojs.png` });
  await c.close();
});
// file:// with JavaScript on
section(async (S) => { const { URL0 } = S; const c = await b.newContext(); const p = await c.newPage(); const errs = []; watch(p, errs); await p.goto('file://' + ROOT + 'index.html'); await p.getByRole('link', { name: /Descale For/ }).count(); ok(await p.locator('#make').isVisible() && !errs.filter((e) => !/manifest|CORS/i.test(e)).length, 'opens from a file', errs.join()); await c.close(); });

// Checklists
section(async (S) => { const { URL0 } = S;
  const c = await b.newContext({ viewport: { width: 375, height: 812 } }); const p = await c.newPage(); const errs = []; watch(p, errs);
  await p.clock.install({ time: new Date(2026, 2, 5, 9) }); await p.goto(URL0 + '#weekly');
  const box = p.locator('#weekly input'), st = p.locator('#weekly .done p'), done = p.locator('#weekly .main'), undo = p.locator('#weekly .undo');
  await box.nth(0).check(); await box.nth(2).check(); await p.reload();
  ok(await box.nth(0).isChecked() && await box.nth(2).isChecked() && !(await box.nth(1).isChecked()), 'ticks survive a reload');
  await done.click(); ok(await st.innerText() === 'Last done today' && !(await box.nth(0).isChecked()), 'done saves today and clears ticks');
  await done.click(); await p.reload(); await undo.click();
  ok(await st.innerText() === 'Not marked as done yet' && await box.nth(0).isChecked(), 'undo works after a double tap and a reload');
  await done.click(); await box.nth(3).check(); await undo.click();
  ok(await box.nth(0).isChecked() && await box.nth(3).isChecked(), 'undo keeps boxes ticked since');
  await done.click(); await done.click();
  for (const [d, t] of [[6, 'Last done yesterday'], [10, 'Last done 5 days ago'], [11, 'Last done 6 days ago'], [12, 'Last done 7 days ago · Due']]) { await p.clock.setFixedTime(new Date(2026, 2, d, 0, 5)); await p.reload(); ok(await st.innerText() === t, `Mar ${d}: ${t}`, await st.innerText()); }
  ok(/7 days ago · Due/.test(await p.locator('#clean [data-status=weekly]').textContent()), 'due label shows on the Clean tab');
  await p.goto(URL0 + '#monthly'); await p.locator('#monthly .main').click();
  for (const [d, due] of [[10, false], [11, true]]) { await p.clock.setFixedTime(new Date(2026, 3, d, 12)); await p.reload(); ok(/Due/.test(await p.locator('#monthly .done p').innerText()) === due, `monthly after ${d + 19} days: due = ${due}`); }
  await p.goto(URL0 + '#daily'); await p.locator('#daily input').first().check(); await p.reload(); ok(await p.locator('#daily input').first().isChecked(), 'daily ticks last the day');
  await p.clock.setFixedTime(new Date(2026, 3, 12, 8)); await p.reload(); ok(!(await p.locator('#daily input').first().isChecked()), 'daily ticks start fresh next day');
  for (const junk of ['{', 'null', '[]', '{"done":{"weekly":{"d":5}},"ticks":{"weekly":{"k":"x"}}}', '{"done":7}']) { await p.evaluate((j) => localStorage.setItem('coffee-guide-v1', j), junk); await p.reload(); await p.goto(URL0 + '#weekly'); await done.click(); }
  ok(!errs.length, 'damaged storage causes no errors', errs.join()); await c.close();
});
section(async (S) => { const { URL0 } = S;
  const c = await b.newContext(); await c.addInitScript(() => Object.defineProperty(window, 'localStorage', { get() { throw new DOMException('no', 'SecurityError'); } }));
  const p = await c.newPage(); const errs = []; watch(p, errs); await p.goto(URL0 + '#weekly'); await p.locator('#weekly input').first().check(); await p.locator('#weekly .main').click();
  ok(!errs.length && /Last done today.*blocking/.test(await p.locator('#weekly .done p').innerText()), 'blocked storage: no errors, honest message', errs.join()); await c.close();
});
// Storage that reads but won't write
section(async ({ URL0 }) => {
  const c = await b.newContext(); await c.addInitScript(() => { Storage.prototype.setItem = () => { throw new Error('full'); }; });
  const p = await c.newPage(); await p.goto(URL0 + '#daily'); await p.locator('#daily input').first().check();
  await p.evaluate(() => document.dispatchEvent(new Event('visibilitychange')));
  ok(await p.locator('#daily input').first().isChecked(), 'full storage keeps ticks while the guide is open'); await c.close();
});
// Navigation and wake lock
section(async (S) => { const { URL0 } = S;
  const c = await b.newContext({ viewport: { width: 375, height: 700 } }); const p = await c.newPage(); await p.goto(URL0);
  await p.locator('a[href="#clean"]').last().click(); await p.locator('#clean a[href="#weekly"]').click(); await p.evaluate(() => scrollTo(0, 150)); await p.waitForTimeout(80);
  await p.locator('#weekly a[href="#grinder"]').first().click(); ok(await p.evaluate(() => scrollY) === 0, 'a new screen opens at the top');
  await p.locator('#grinder .back').click(); await p.waitForTimeout(80); ok(await p.locator('#weekly').isVisible() && await p.evaluate(() => scrollY) > 50, 'Back returns to the same spot');
  await p.goBack(); ok(await p.locator('#clean').isVisible(), 'swipe back works');
  await p.goto('about:blank'); await p.goto(URL0 + '#descale'); await p.locator('#descale .back').click(); ok(await p.locator('#clean').isVisible(), 'Back works from a direct link');
  await p.goto(URL0 + '#nonsense%'); ok(await p.locator('#make').isVisible(), 'unknown link opens Make'); await c.close();
});
for (const mode of ['ok', 'fail', 'none']) section(async ({ URL0 }) => {
  const c = await b.newContext(); await c.addInitScript((mode) => {
    if (mode === 'none') { delete Navigator.prototype.wakeLock; return; }
    window.held = 0; Object.defineProperty(navigator, 'wakeLock', { value: { request: async () => { if (mode === 'fail') throw new Error('no'); window.held++; const t = new EventTarget(); t.release = async () => { window.held--; t.dispatchEvent(new Event('release')); }; return t; } } });
  }, mode);
  const p = await c.newPage(); const errs = []; watch(p, errs); await p.goto(URL0 + '#latte'); const w = p.locator('#latte .wake');
  if (mode === 'none') ok(await w.count() === 0, 'screen-on switch is hidden when unsupported');
  else { await w.click(); await p.waitForTimeout(50); const on = await w.getAttribute('aria-checked');
    if (mode === 'fail') ok(on === 'false' && !errs.length, 'a refused screen lock turns the switch back off');
    else { ok(on === 'true' && await p.evaluate(() => held) === 1, 'screen-on switch holds the lock'); await p.evaluate(() => { location.hash = 'make'; }); await p.waitForTimeout(50); ok(await p.evaluate(() => held) === 0, 'leaving the recipe lets go of it'); } }
  await c.close();
});
await Promise.all(jobs);
await b.close();
console.log(bad ? `\n${bad} failed` : '\nAll passed'); process.exit(bad ? 1 : 0);
