// Rebuilds the finished files from tools/. Only needed if you change the guide:  node tools/build.mjs
import { readFileSync, writeFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import * as D from './content.mjs';
import { basket, icon, tabIcon, chev, warnIcon, fig } from './drawings.mjs';

const here = (f) => new URL(f, import.meta.url);
const out = (f) => new URL('../' + f, import.meta.url);
const read = (f) => readFileSync(here(f), 'utf8').trim();

const md = (t) => t
  .replace(/(\d) (oz|fl oz|minutes?|seconds?|days?|months?|g|inches)\b/g, '$1\u00a0$2')
  .replace(/\[\[([^\]]+)\]\]([.,])/g, '<span class="nw"><kbd>$1</kbd>$2</span>')
  .replace(/\[\[([^\]]+)\]\]/g, '<kbd>$1</kbd>')
  .replace(/\{\{(.+?)\}\}/g, '<b class="set">$1</b>')
  .replace(/`(.+?)`/g, '<code>$1</code>')
  .replace(/\[([^\]]+)\]\(([^)]+)\)/g, '<a href="$2">$1</a>')
  .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
  .replace(/\(habit\)/g, '<span class="habit">Good habit</span>');

const warn = (t) => (t ? `<p class="warn">${warnIcon}<span>${md(t)}</span></p>` : '');
const note = (t) => (t ? `<span class="note">${md(t)}</span>` : '');
const dots = (a) => `<ul class="dots">${a.map((t) => `<li>${md(t)}</li>`).join('')}</ul>`;
const count = (a) => `<ol class="count">${a.map((t) => `<li>${md(t)}</li>`).join('')}</ol>`;
const either = (a) => (a ? `<div class="either">${a.map(([k, t]) => `<div><b class="k">${k}</b>${md(t)}</div>`).join('')}</div>` : '');

const steps = (phases) => {
  let n = 0;
  return phases.map((p) => {
    const start = n + 1;
    const li = p.steps.map((s) => `<li><i>${++n}</i>${md(s.t)}${note(s.note)}${either(s.either)}${warn(s.warn)}${s.fig ? fig(s.fig) : ''}</li>`).join('\n');
    return `<h3>${p.title}</h3>\n<ol class="steps" role="list" start="${start}">\n${li}\n</ol>`;
  }).join('\n');
};

const page = (id, tab, title, body, hasSteps) =>
  `<details class="view page" id="${id}" data-tab="${tab}"${hasSteps ? ' data-steps' : ''} open>\n<summary><h2>${title}</h2></summary>\n${body}\n</details>`;
const row = (href, name, line, { ic = '', status = '' } = {}) =>
  `<li><a class="row" href="#${href}">${ic}<span><b>${name}</b><small>${line}</small>${status ? `<small class="status" data-status="${status}"></small>` : ''}</span>${chev}</a></li>`;
const start = '<div class="steps-start"></div>';
const done = (id, name) => `<div class="done" data-done="${id}" data-name="${name}"></div>`;
const fold = (q, body, cls = 'q') => `<details class="${cls}" open><summary><span>${md(q)}</span>${chev}</summary><div>${body}</div></details>`;
const facts = (rows) => `<ul class="facts">${rows.map(([k, t, w]) => `<li><b class="k">${md(k)}</b>${md(t || '')}${warn(w)}</li>`).join('')}</ul>`;

/* Make */
const groupNames = [...new Set(D.recipes.map((r) => r.group))];
const makeTab = `<section class="view on" id="make">
<p class="brand">Ninja Luxe Café Pro, ES701</p>
<h1>What are you making?</h1>
<p class="offline" role="status" hidden>Saved for offline</p>
${groupNames.map((g) => `<h3>${g}</h3>\n<ul class="menu">${D.recipes.filter((r) => r.group === g).map((r) => row(r.id, r.name, r.line, { ic: icon(r.icon) })).join('\n')}</ul>`).join('\n')}
</section>`;
const recipe = (r) => page(r.id, 'make', r.name, `
<dl class="glance"><div><dt>Basket</dt><dd>${r.basket}</dd></div><div><dt>Cup size</dt><dd>${r.cup}</dd></div><div><dt>Tamp?</dt><dd>${r.tamp}</dd></div></dl>
${r.makes ? `<p class="sub">${r.makes}</p>` : ''}${r.tip ? `<p class="sub">${r.tip}</p>` : ''}
${start}${steps(r.phases)}
<div class="box"><h3>Clean up now</h3>${dots(r.clean)}</div>
${r.noCoffee ? '' : `<div class="fold">${fold('If {{RINSE}} shows on the machine', count(D.RINSE_STEPS))}</div>
<p>Not quite right?</p><a class="btn" href="#taste">Fix the taste</a>`}`, true);

/* Clean */
const cleanTab = `<section class="view" id="clean">
<h1>Keep it clean</h1>
<ul class="menu">${D.groups.map((g) => row(g.id, g.name, g.line, { status: g.id === 'light' ? '' : g.id })).join('\n')}</ul>
<h3>Step by step</h3>
<ul class="menu">${D.jobs.map((j) => row(j.id, j.name, j.line, { status: j.done })).join('\n')}
${row('wash', 'What can go in the dishwasher', 'And what must never get wet')}</ul>
</section>`;
const item = ([k, t, x = {}]) => {
  const more = note(x.note) + (x.list ? count(x.list) : '') + warn(x.warn) + (x.link ? `<a class="btn" href="${x.link[0]}">${x.link[1]}</a>` : '');
  return `<li data-k="${k}"><span class="t">${md(t)}</span>${more ? `<div class="more">${more}</div>` : ''}</li>`;
};
const lightPage = `<h3><kbd>CLEAN</kbd> light</h3><p>Run the clean cycle with a cleaning tablet. It takes about 6 minutes.</p>
<a class="btn" href="#cycle">Clean cycle steps</a>${done('cycle', 'clean cycle')}
<h3><kbd>DESCALE</kbd> light</h3><p>Descale the machine. It takes about 90 minutes.</p>
<a class="btn" href="#descale">Descale steps</a>${done('descale', 'descale')}`;
const group = (g) => page(g.id, 'clean', g.name, g.id === 'light' ? lightPage : `<p class="sub">${g.intro || g.line}</p>
<ul class="check" data-list="${g.id}"${g.fresh ? ' data-fresh' : ''}>${g.items.map(item).join('\n')}</ul>${done(g.id, g.name)}`);
const job = (j) => page(j.id, 'clean', j.name, `<p class="sub">${j.line}</p>${j.intro ? `<p>${j.intro}</p>` : ''}
<div class="box"><h3>You need</h3>${dots(j.need)}</div>${warn(j.tip)}
${start}${steps(j.phases)}${j.done ? done(j.done, j.name) : `<p><a class="btn" href="#weekly">Back to the weekly list</a></p>`}`, true);
const washPage = page('wash', 'clean', 'What can go in the dishwasher', D.wash.map(([h, a]) => `<h3>${h}</h3>${dots(a)}`).join('\n'));

/* Fix */
const fixTab = `<section class="view" id="fix">
<h1>What’s wrong?</h1>
<h3>Problems</h3>
${D.problems.map(([q, a]) => fold(q, a.length > 1 ? count(a) : `<p>${md(a[0])}</p>`)).join('\n')}
<h3>Lights and messages</h3>
<p class="sub">What the words on the panel mean.</p>
<ul class="facts">${D.messages.map(([k, t, l]) => `<li><b class="k set">${k}</b>${md(t)}${l ? count(l) : ''}</li>`).join('\n')}</ul>
<div class="box"><h3>Still stuck?</h3><p>Ninja can help by phone.</p><a class="btn main" href="tel:+18776465288">Call 1-877-646-5288</a></div>
</section>`;

/* Learn */
const L = [
  ['tips', 'Daily use and tips', 'Small things that help every day', D.daily.map(([h, a]) => `<h3>${h}</h3>${dots(a)}`).join('')],
  ['setup', 'First-time setup', 'Once, when the machine is new', steps(D.setup), true],
  ['baskets', 'Which basket', 'Single, Double or Luxe', `<ul class="facts">${D.baskets.map(([n, k, t, g]) => `<li class="basket">${basket(n)}<div><b class="k">${k}</b>${t}<span class="note">${g}</span></div></li>`).join('')}</ul>
<p>The Luxe basket needs at least <strong>18 oz</strong> of water in the tank. For the others, stay above the <strong>MIN</strong> line.</p><p>The machine senses which basket is in and only offers drinks that fit it.</p>`],
  ['buttons', 'Button guide', 'What everything does', `${facts(D.buttons)}<h3>Good to know</h3>${dots(D.goodToKnow)}`],
  ['milk', 'Milk guide', 'Foam settings and which milk', `<h3>Which foam</h3><ul class="facts">${D.froths.map(([k, t]) => `<li><b class="k set">${k}</b>${t}</li>`).join('')}</ul><h3>Which milk</h3>${dots(D.milks)}\n${steps(D.milkSteps)}`],
  ['taste', 'Fix the taste', 'Too bitter, too sour, too weak', `${facts(D.taste)}
${steps(D.tasteSteps)}<h3>Espresso strength</h3>${facts(D.strengths)}<h3>Coffee strength</h3><p>Choose mild, default or bold.</p>
<div class="box"><p>Start each new bean at <b class="set">RECOMMENDED</b>. Then change the grind a little at a time, and taste again.</p></div>`],
  ['beans', 'Beans', 'What to buy and how to keep them', D.beans.map(([h, a]) => `<h3>${h}</h3>${dots(a)}`).join('')],
  ['settings', 'Settings', 'Beeps, eco mode, water hardness', `${steps(D.settingsSteps)}<h3>What the codes mean</h3>${facts(D.settings.map(([c, t, w]) => ['`' + c + '`', t, w]))}`],
  ['safety', 'Safety', 'A short read, worth it', D.safety.map(([h, a]) => `<h3>${h}</h3>${dots(a)}`).join('')],
];
const learnTab = `<section class="view" id="learn">
<h1>Get to know it</h1>
<ul class="menu">${L.map(([id, n, l]) => row(id, n, l)).join('\n')}</ul>
</section>`;

const tabs = [['make', 'Make'], ['clean', 'Clean'], ['fix', 'Fix'], ['learn', 'Learn']];
const FILES = ['./', './index.html', './manifest.webmanifest', './icon-180.png', './icon-192.png', './icon-512.png'];

const html = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>Coffee</title>
<meta name="description" content="A simple guide to the Ninja Luxe Café Pro ES701.">
<meta name="robots" content="noindex">
<meta name="color-scheme" content="dark">
<meta name="theme-color" content="#15100c">
<meta name="format-detection" content="telephone=no">
<meta name="mobile-web-app-capable" content="yes">
<meta name="apple-mobile-web-app-capable" content="yes">
<meta name="apple-mobile-web-app-title" content="Coffee">
<meta name="apple-mobile-web-app-status-bar-style" content="black-translucent">
<link rel="manifest" href="./manifest.webmanifest">
<link rel="apple-touch-icon" href="./icon-180.png">
<link rel="icon" type="image/png" href="./icon-192.png">
<script>document.documentElement.classList.add('js')</script>
<style>
${read('style.css')}
</style>
</head>
<body>
<div class="top"></div>
<main>
${makeTab}
${D.recipes.map(recipe).join('\n')}
${cleanTab}
${D.groups.map(group).join('\n')}
${D.jobs.map(job).join('\n')}
${washPage}
${fixTab}
${learnTab}
${L.map(([id, n, , body, st]) => page(id, 'learn', n, (st ? start : '') + body, st)).join('\n')}
</main>
<nav class="tabbar" aria-label="Main">${tabs.map(([id, n]) => `<a href="#${id}">${tabIcon[id]}${n}</a>`).join('')}</nav>
<script>
${read('app.js').replace('/*FILES*/[]', () => JSON.stringify(FILES))}
</script>
</body>
</html>
`;

const manifest = JSON.stringify({
  name: 'Coffee guide', short_name: 'Coffee', description: 'A simple guide to the Ninja Luxe Café Pro ES701.',
  lang: 'en', start_url: './', scope: './', display: 'standalone', background_color: '#15100c', theme_color: '#15100c',
  icons: [
    { src: './icon-180.png', sizes: '180x180', type: 'image/png' },
    { src: './icon-192.png', sizes: '192x192', type: 'image/png' },
    { src: './icon-512.png', sizes: '512x512', type: 'image/png' },
  ],
}, null, 2) + '\n';

writeFileSync(out('index.html'), html);
writeFileSync(out('manifest.webmanifest'), manifest);
const hash = createHash('sha256').update(html).update(manifest);
for (const n of [180, 192, 512]) hash.update(readFileSync(out(`icon-${n}.png`)));
const sw = read('sw.template.js') + '\n';
hash.update(sw);
writeFileSync(out('sw.js'), sw.replace('__VERSION__', hash.digest('hex').slice(0, 10)).replace('__FILES__', JSON.stringify(FILES, null, 2)));
console.log('Built', (html.length / 1024).toFixed(0) + ' KB');
