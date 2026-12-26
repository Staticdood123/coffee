// Redraws the three app icons (needs Playwright):  node tools/icons.mjs
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import { appIcon } from './drawings.mjs';
const { chromium } = createRequire(import.meta.url)('playwright');
const b = await chromium.launch();
for (const n of [180, 192, 512]) {
  const p = await b.newPage({ viewport: { width: n, height: n } });
  await p.setContent(`<style>body{margin:0}svg{display:block;width:${n}px}</style>${appIcon}`);
  await p.screenshot({ path: fileURLToPath(new URL(`../icon-${n}.png`, import.meta.url)) });
}
await b.close();
