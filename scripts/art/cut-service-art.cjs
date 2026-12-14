const sharp = require('D:/company/apps/web/node_modules/sharp');
const fs = require('fs');
const path = require('path');
const D = 'C:/Users/Aanand/Downloads/',
  OUT = 'D:/company/apps/web/public/services/art/';
const order = [
  ['social-media-marketing', 'step'],
  ['maintenance-hosting', 'step'],
  ['seo', 'step'],
  ['payment-integration', 'step'],
  ['ui-ux-design', 'step'],
  ['mobile-apps', 'step'],
  ['web-applications', 'step'],
  ['product-engineering', 'step'],
  ['ui-ux-design', 'fit'],
  ['ui-ux-design', 'hero'],
  ['mobile-apps', 'fit'],
  ['mobile-apps', 'hero'],
  ['web-applications', 'fit'],
  ['web-applications', 'hero'],
  ['product-engineering', 'hero'],
  ['product-engineering', 'fit'],
  ['payment-integration', 'fit'],
  ['payment-integration', 'hero'],
  ['social-media-marketing', 'fit'],
  ['social-media-marketing', 'hero'],
  ['maintenance-hosting', 'fit'],
  ['maintenance-hosting', 'hero'],
  ['seo', 'fit'],
  ['seo', 'hero'],
];
const t0 = new Date('2026-12-14T09:12:00').getTime(),
  t1 = new Date('2026-12-14T09:14:00').getTime();
const files = fs
  .readdirSync(D)
  .filter((n) => n.endsWith('.jpg'))
  .map((n) => [n, fs.statSync(D + n).mtimeMs])
  .filter((f) => f[1] > t0 && f[1] < t1)
  .sort((a, b) => a[1] - b[1])
  .map((f) => f[0]);
if (files.length !== 24) throw Error('got ' + files.length);
// solve least squares for backdrop = quadratic in x,y over neutral bright border pixels
function fit(px, w, h) {
  const F = (x, y) => [1, x, y, x * x, y * y, x * y];
  const A = Array.from({ length: 6 }, () => Array(7).fill(0));
  const b = Math.round(Math.min(w, h) * 0.09);
  const lum = [];
  for (let y = 0; y < h; y += 2)
    for (let x = 0; x < w; x += 2) {
      if (x > b && x < w - b && y > b && y < h - b) continue;
      const i = (y * w + x) * 3,
        r = px[i],
        g = px[i + 1],
        bl = px[i + 2];
      const mx = Math.max(r, g, bl),
        mn = Math.min(r, g, bl);
      if (mn > 205 && mx - mn < 12) lum.push([x / w, y / h, (r + g + bl) / 3]);
    }
  if (lum.length < 200) return () => 250;
  const med = lum.map((l) => l[2]).sort((a, b) => a - b)[lum.length >> 1];
  for (const [x, y, l] of lum) {
    if (l < med - 14) continue;
    const f = F(x, y);
    for (let i = 0; i < 6; i++) {
      for (let j = 0; j < 6; j++) A[i][j] += f[i] * f[j];
      A[i][6] += f[i] * l;
    }
  }
  for (let i = 0; i < 6; i++) A[i][i] += 1e-3 * lum.length * (i ? 1 : 0);
  for (let i = 0; i < 6; i++) {
    let p = i;
    for (let k = i + 1; k < 6; k++)
      if (Math.abs(A[k][i]) > Math.abs(A[p][i])) p = k;
    [A[i], A[p]] = [A[p], A[i]];
    for (let k = 0; k < 6; k++)
      if (k !== i) {
        const m = A[k][i] / A[i][i];
        for (let j = i; j < 7; j++) A[k][j] -= m * A[i][j];
      }
  }
  const c = A.map((r, i) => r[6] / r[i]);
  return (x, y) =>
    Math.max(
      225,
      Math.min(
        255,
        F(x / w, y / h).reduce((s, f, i) => s + f * c[i], 0),
      ),
    );
}
async function one(src, box, out, bg, width, foot = 0) {
  let p = sharp(src);
  if (box) p = p.extract(box);
  const { data, info } = await p
    .removeAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });
  const { width: w, height: h } = info;
  const B = fit(data, w, h);
  for (let y = 0; y < h; y++)
    for (let x = 0; x < w; x++) {
      const k = (y * w + x) * 3,
        b = B(x, y) - 3;
      for (let c = 0; c < 3; c++) {
        data[k + c] = Math.min(255, Math.round((data[k + c] / b) * bg[c]));
        if (bg[c] > 250) data[k + c] = Math.min(bg[c], data[k + c]);
      }
    }
  // the last few pixels fade to the backdrop only where they are already nearly backdrop
  if (foot)
    for (let y = Math.round(h * (1 - foot)); y < h; y++) {
      const t = (h - 1 - y) / (h * foot);
      for (let x = 0; x < w; x++) {
        const k = (y * w + x) * 3,
          mn = Math.min(data[k], data[k + 1], data[k + 2]),
          mx = Math.max(data[k], data[k + 1], data[k + 2]);
        if ((mn < 110 && !out.includes('ui-ux')) || mx - mn > 22) continue;
        for (let c = 0; c < 3; c++)
          data[k + c] = Math.round(data[k + c] * t + bg[c] * (1 - t));
      }
    }
  const E = Math.round(w * 0.05);
  for (let y = 0; y < h; y++)
    for (let x = 0; x < w; x++) {
      const d = Math.min(x, y, w - 1 - x, h - 1 - y);
      if (d >= E) continue;
      const k = (y * w + x) * 3;
      const mn = Math.min(data[k], data[k + 1], data[k + 2]);
      if (mn < 222) continue;
      const t = d / E;
      for (let c = 0; c < 3; c++)
        data[k + c] = Math.round(data[k + c] * t + bg[c] * (1 - t));
    }
  fs.mkdirSync(path.dirname(out), { recursive: true });
  await sharp(data, { raw: { width: w, height: h, channels: 3 } })
    .resize({ width })
    .webp({ quality: 86 })
    .toFile(out);
}
(async () => {
  for (let i = 0; i < 24; i++) {
    const [slug, kind] = order[i],
      src = D + files[i],
      o = OUT + slug + '/';
    if (kind === 'hero')
      await one(
        src,
        null,
        o + 'hero.webp',
        [251, 253, 252],
        1376,
        ['mobile-apps', 'product-engineering', 'ui-ux-design'].includes(slug)
          ? 0.2
          : 0,
      );
    else
      for (let q = 0; q < 4; q++)
        await one(
          src,
          {
            left: (q % 2) * 688 + 5,
            top: (q >> 1) * 384 + 5,
            width: 678,
            height: 374,
          },
          `${o}${kind}-${q + 1}.webp`,
          kind === 'step' ? [242, 247, 244] : [255, 255, 255],
          678,
        );
  }
  const slugs = [...new Set(order.map((o) => o[0]))].sort();
  for (const half of [0, 1]) {
    const comp = [];
    slugs.slice(half * 4, half * 4 + 4).forEach((s, r) => {
      [
        'hero',
        'fit-1',
        'fit-2',
        'fit-3',
        'fit-4',
        'step-1',
        'step-2',
        'step-3',
        'step-4',
      ].forEach((n, c) =>
        comp.push(
          n === 'hero'
            ? { n, s, x: 0, y: r * 260, w: 380 }
            : {
                n,
                s,
                x: 400 + ((c - 1) % 4) * 235,
                y: r * 260 + (c > 4 ? 130 : 0),
                w: 225,
              },
        ),
      );
    });
    await sharp({
      create: { width: 1340, height: 1040, channels: 3, background: '#fbfdfc' },
    })
      .composite(
        await Promise.all(
          comp.map(async (c) => ({
            input: await sharp(`${OUT}${c.s}/${c.n}.webp`)
              .resize({ width: c.w })
              .toBuffer(),
            left: c.x,
            top: c.y,
          })),
        ),
      )
      .jpeg()
      .toFile(__dirname + `/sheet${half}.jpg`);
  }
})();
