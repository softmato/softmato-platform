// Studio photos -> public/services/photos/<slug>/{joy,work,before,after}.webp.
// Usage: node cut-service-photos.cjs <folder of <slug>__{joy,work,pair}.jpg>
const sharp = require('D:/company/apps/web/node_modules/sharp');
const fs = require('fs');
const path = require('path');
const src = process.argv[2];
const OUT = 'D:/company/apps/web/public/services/photos/';
// Lift the near-white backdrop to pure white so it vanishes when multiplied.
const save = async (img, file) => {
  const lifted = img.linear(255 / 242, 0);
  await lifted.clone().webp({ quality: 82 }).toFile(file);
  await lifted
    .clone()
    .avif({ quality: 62, effort: 7 })
    .toFile(file.replace('.webp', '.avif'));
};
(async () => {
  for (const f of fs.readdirSync(src).filter((n) => /__\w+\.jpg$/.test(n))) {
    const [slug, kind] = f.replace('.jpg', '').split('__');
    fs.mkdirSync(OUT + slug, { recursive: true });
    const file = path.join(src, f);
    if (kind !== 'pair') {
      await save(sharp(file), `${OUT}${slug}/${kind}.webp`);
      continue;
    }
    for (const [i, name] of ['before', 'after'].entries())
      await save(
        sharp(file).extract({
          left: i ? 698 : 6,
          top: 0,
          width: 672,
          height: 768,
        }),
        `${OUT}${slug}/${name}.webp`,
      );
  }
})();
