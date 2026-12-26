// Original line drawings. A = accent, everything else is currentColor (cream).
const A = 'var(--accent)', M = 'var(--milk)', L = 'var(--muted)';
const wrap = (w, h, label, body) => `<svg class="fig" viewBox="0 0 ${w} ${h}" role="img" aria-label="${label}" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${body}</svg>`;
const txt = (x, y, t, a = 'start') => `<text x="${x}" y="${y}" text-anchor="${a}" fill="currentColor" stroke="none" font-size="16">${t}</text>`;

const jug = (milk, whisk) => `
<path d="M56 180h128l10 14H46z"/>
<path d="M74 70h92l-5 108H79z"/><path d="M74 70l-13-10 M166 92c30-4 34 58-3 56"/>
${milk ? `<path d="M76.400 118h87.200l-2.800 58H79.200z" fill="${M}" fill-opacity=".22" stroke="none"/><path d="M76.500 118h87"/>` : ''}
${whisk ? `<ellipse cx="114" cy="168" rx="19" ry="5"/><path d="M95 168c4-15 34-15 38 0 M114 156v12"/>` : ''}
<path d="M138 14v28c0 8-8 12-8 22v${milk ? 74 : 84}" stroke="${A}" stroke-width="5"/>
${txt(152, 34, 'Steam wand')}${txt(210, 190, 'Platform')}`;

const F = {
  dots: wrap(300, 176, 'The orange dot on the portafilter sits directly below the orange dot on the machine', `
<path d="M62 14h176v34c0 7-5 12-12 12H74c-7 0-12-5-12-12z"/>
<path d="M88 104h124c5 0 8 3 8 8v6c0 5-3 8-8 8H88c-5 0-8-3-8-8v-6c0-5 3-8 8-8z"/><path d="M94 126l8 26h96l8-26 M138 152v12h24v-12"/>
<path d="M220 110h52c9 0 14 3 14 8s-5 8-14 8h-54"/>
<circle cx="112" cy="46" r="6.500" fill="${A}" stroke="none"/><circle cx="112" cy="115" r="6.500" fill="${A}" stroke="none"/>
<path d="M112 60v38" stroke="${A}" stroke-dasharray="1 7" stroke-width="3"/>
${txt(130, 41, 'Machine')}${txt(126, 87, 'Dots line up')}`),
  jug: wrap(300, 204, 'Milk jug on its platform, whisk at the bottom, with the steam wand inside the jug', jug(true, true)),
  jugNoWhisk: wrap(300, 204, 'Milk jug with no whisk, on its platform with the steam wand inside the jug', jug(true, false)),
  jugEmpty: wrap(300, 204, 'Empty milk jug on its platform with the steam wand inside the jug', jug(false, false)),
  disc: wrap(300, 176, 'Cleaning disc lying on the basket with its handle pointing up and a tablet in the center', `
<path d="M66 100h118 M74 100l8 48h86l8-48"/><path d="M60 110h12 M178 110h96c8 0 12 3 12 7s-4 7-12 7h-94"/>
<path d="M70 92h110" stroke-width="7" stroke="${A}"/>
<path d="M98 88V62c0-9 6-14 14-14h26c8 0 14 5 14 14v26" stroke="${A}" stroke-width="3"/>
<path d="M114 85v-7c0-3 3-5 6-5h10c3 0 6 2 6 5v7z" fill="var(--ink)" stroke="none"/>
${txt(125, 34, 'Handle up', 'middle')}${txt(196, 78, 'Tablet')}<path d="M190 73l-48 6" stroke="${L}" stroke-width="1.500"/>${txt(125, 132, 'Basket', 'middle')}`),
};
export const fig = (n) => F[n];

const depth = { single: [22, 30], double: [34, 36], luxe: [56, 40] };
export const basket = (n) => {
  const [d, w] = depth[n], c = 60, y = 18;
  const holes = [-2, -1, 0, 1, 2].map((i) => `<circle cx="${c + i * w / 3.200}" cy="${y + d - 5}" r="1.600" fill="currentColor" stroke="none"/>`).join('');
  return `<svg class="bask" viewBox="0 0 120 84" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.200" stroke-linecap="round" stroke-linejoin="round"><path d="M${c - w} ${y + 9}h${2 * w}l-3 ${d - 9}H${c - w + 3}z" fill="${A}" fill-opacity=".28" stroke="none"/><path d="M14 ${y}h92 M${c - 41} ${y}L${c - w} ${y + 8}L${c - w + 4} ${y + d}H${c + w - 4}L${c + w} ${y + 8}L${c + 41} ${y}"/>${holes}</svg>`;
};

/* Menu icons: each cup shows what's inside it. coffee = accent, milk = cream. */
const ic = (b) => `<svg class="ic" viewBox="0 0 48 48" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.800" stroke-linecap="round" stroke-linejoin="round">${b}</svg>`;
const cf = `fill="${A}" stroke="none"`, mk = `fill="${M}" stroke="none"`;
const glass = 'M13 6h22l-3 36H16z';
const ice = '<path d="M17 15l6-2 2 6-6 2z M26 20l5 1-1 6-5-1z"/>';
const mug = 'M9 14h24v20c0 4-3 7-7 7H16c-4 0-7-3-7-7z', ear = '<path d="M33 19h3c7 0 7 13 0 13h-3"/>';
const icons = {
  latte: `<path d="M9.500 26h23v8c0 4-3 6.500-7 6.500h-9c-4 0-7-2.500-7-6.500z" ${cf}/><path d="M9.500 17h23v9h-23z" ${mk}/><path d="${mug}"/>${ear}`,
  cappuccino: `<path d="M7 24h28c0 10-5 15-10 15h-8c-5 0-10-5-10-15z" ${cf}/><path d="M7 23c0-8 7-6 8-9 4-3 9-2 11 1 5-1 9 3 9 8z" ${mk}/><path d="M6 23h30c0 11-5 16-11 16h-8C11 39 6 34 6 23z M36 26c7-2 8 8-2 8 M10 43h22"/>`,
  espresso: `<path d="M13 28h18c0 6-3 9-6 9h-6c-3 0-6-3-6-9z" ${cf}/><path d="M12 21h20v7c0 6-4 9-7 9h-6c-3 0-7-3-7-9z M32 24c6-1 6 7-1 7 M8 42h28"/>`,
  americano: `<path d="M9.500 24h23v10c0 4-3 6.500-7 6.500h-9c-4 0-7-2.500-7-6.500z" ${cf}/><path d="${mug}"/>${ear}<path d="M17 9c-2-2 2-3 0-5 M25 9c-2-2 2-3 0-5"/>`,
  mug: `<path d="M9.500 18h23v16c0 4-3 6.500-7 6.500h-9c-4 0-7-2.500-7-6.500z" ${cf}/><path d="${mug}"/>${ear}`,
  iced: `<path d="M14 15h20l-2.300 26.500H16.300z" ${cf} opacity=".8"/><path d="${glass}"/>${ice}`,
  coldbrew: `<path d="M13.700 12h20.600L31.700 41.500H16.300z" ${cf}/><path d="${glass}"/><path d="M27 31L33 2"/>`,
  icedlatte: `<path d="M14 14h20l-1 12H15z" ${cf}/><path d="M15 26h18l-1.300 15.500H16.300z" ${mk}/><path d="${glass}"/>`,
  tea: `<path d="M8 20h26v8c0 8-5 12-9 12h-8c-4 0-9-4-9-12z M34 23c8-1 8 10-1 10 M16 14c-3-3 3-4 0-8 M25 14c-3-3 3-4 0-8"/>`,
};
export const icon = (n) => ic(icons[n]);

const ui = (b) => `<svg class="ui" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.800" stroke-linecap="round" stroke-linejoin="round">${b}</svg>`;
export const tabIcon = {
  make: ui('<path d="M4 9h13v6a5 5 0 0 1-5 5H9a5 5 0 0 1-5-5z M17 11h1.500a2.500 2.500 0 0 1 0 5H17 M8.500 5.500V3 M12.500 5.500V3"/>'),
  clean: ui('<path d="M12 3c4 5 6 7.500 6 11a6 6 0 0 1-12 0c0-3.500 2-6 6-11z M9 14.500a3 3 0 0 0 3 3"/>'),
  fix: ui('<path d="M20 7.500a5 5 0 0 1-6.700 5.200L7 19a2.100 2.100 0 0 1-3-3l6.300-6.300A5 5 0 0 1 16.500 4l-3 3 .5 3 3 .5z"/>'),
  learn: ui('<path d="M12 6.500C10 5 7 4.500 3.500 5v13c3.500-.5 6.500 0 8.500 1.500 2-1.500 5-2 8.500-1.500V5C17 4.500 14 5 12 6.500z M12 6.500v13"/>'),
};
export const chev = '<svg class="chev" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 5l7 7-7 7"/></svg>';
export const warnIcon = '<svg class="wi" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 4l9 16H3z M12 10v4.500 M12 17.400v.1"/></svg>';

export const appIcon = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512"><rect width="512" height="512" fill="#17110d"/>
<path d="M130 212h216v84c0 52-40 92-92 92h-32c-52 0-92-40-92-92z" fill="#f4eadb"/>
<path d="M346 236h16c56 0 56 92 0 92h-22" fill="none" stroke="#f4eadb" stroke-width="22" stroke-linecap="round"/>
<ellipse cx="238" cy="212" rx="108" ry="27" fill="#f4eadb"/><ellipse cx="238" cy="213" rx="90" ry="18" fill="#e5a955"/>
<path d="M196 164c-20-24 20-34 0-62 M238 164c-20-24 20-34 0-62 M280 164c-20-24 20-34 0-62" fill="none" stroke="#e5a955" stroke-width="13" stroke-linecap="round"/></svg>`;
