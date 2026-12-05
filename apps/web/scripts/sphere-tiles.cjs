/**
 * Renders the home page's service-sphere tiles (public/home/sphere/*.webp).
 * Usage: node scripts/sphere-tiles.cjs . /tmp/out, then convert the PNGs to webp.
 * Each tile is a soft tinted square with one of the 3D assets on it, or a
 * clay badge with a Hugeicons glyph where no 3D asset exists yet.
 */
const path = require('path');
const fs = require('fs');
const { chromium } = require('playwright');
const web = process.argv[2];
const out = process.argv[3];
const icons = require(path.join(web, 'node_modules/@hugeicons/core-free-icons'));
const svg = (name) => {
  const nodes = icons[name];
  const body = nodes.map(([tag, a]) => {
    const attrs = Object.entries(a).filter(([k]) => k !== 'key').map(([k, v]) => {
      const kk = k.replace(/[A-Z]/g, (c) => '-' + c.toLowerCase());
      return `${kk}="${v}"`;
    }).join(' ');
    return `<${tag} ${attrs}/>`;
  }).join('');
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" color="#fff" style="width:190px;height:190px">${body}</svg>`;
};
const img = (rel) => 'data:image/webp;base64,' + fs.readFileSync(path.join(web, 'public', rel)).toString('base64');
const TILES = [
  { id: 'website-development', bg: ['#e0f2fe', '#bae6fd'], asset: 'home/disciplines/web.webp' },
  { id: 'app-development', bg: ['#ede9fe', '#ddd6fe'], asset: 'home/believe/app.webp', size: 66 },
  { id: 'website-design', bg: ['#dbeafe', '#bfdbfe'], asset: 'home/believe/web.webp' },
  { id: 'app-design', bg: ['#fce7f3', '#fbcfe8'], asset: 'home/believe/ui.webp', size: 68 },
  { id: 'seo', bg: ['#fef3c7', '#fde68a'], icon: 'Search01Icon', clay: ['#fbbf24', '#d97706'] },
  { id: 'digital-marketing', bg: ['#ffe4e6', '#fecdd3'], icon: 'Megaphone01Icon', clay: ['#fb7185', '#e11d48'] },
  { id: 'custom-software', bg: ['#ecfeff', '#cffafe'], asset: 'home/services/web-applications.webp', size: 86 },
  { id: 'hosting-care', bg: ['#e0e7ff', '#c7d2fe'], asset: 'home/believe/server.webp', size: 66 },
];
(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 512, height: 512 } });
  for (const t of TILES) {
    const inner = t.asset
      ? `<img src="${img(t.asset)}" style="width:${t.size || 76}%;height:${t.size || 76}%;object-fit:contain;filter:drop-shadow(0 22px 26px rgba(15,23,42,.22))">`
      : `<div style="width:290px;height:290px;border-radius:84px;display:grid;place-items:center;background:linear-gradient(150deg,${t.clay[0]},${t.clay[1]});box-shadow:inset 0 10px 18px rgba(255,255,255,.45),inset 0 -14px 24px rgba(0,0,0,.18),0 30px 40px -14px ${t.clay[1]}99">${svg(t.icon)}</div>`;
    await page.setContent(`<html><body style="margin:0"><div style="width:512px;height:512px;display:grid;place-items:center;background:radial-gradient(120% 120% at 30% 20%, ${t.bg[0]}, ${t.bg[1]})">${inner}</div></body></html>`);
    await page.waitForTimeout(150);
    const file = path.join(out, t.id + '.png');
    await page.screenshot({ path: file });
  }
  await browser.close();
})();
