/**
 * Renders one service film: scenes/<slug>.html -> apps/web/public/services/
 * <slug>.webm (VP9 with alpha) and <slug>.webp (the last frame, the poster).
 *
 *   node scripts/film/render.mjs web-applications [--keep]
 *
 * Headless Chrome is driven over CDP with a transparent page background; each
 * frame seeks every CSS animation to its time (Web Animations API), screenshots
 * it, and ffmpeg stitches the PNGs. Needs Chrome and ffmpeg on this machine.
 */
import { spawn, execFileSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const out = join(here, '../../apps/web/public/services');
const CHROME = 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const [slug] = process.argv.slice(2);
const FPS = 24;
const SECONDS = 4.2;
const PORT = 9440 + Math.floor(Math.random() * 40);

if (!slug) throw new Error('usage: render.mjs <slug>');

const work = mkdtempSync(join(tmpdir(), `film-${slug}-`));
const page = join(work, 'index.html');
writeFileSync(
  page,
  `<!doctype html><meta charset="utf-8">
<link href="https://fonts.googleapis.com/css2?family=Inter:wght@500;600;700&family=Outfit:wght@600;700&display=swap" rel="stylesheet">
<style>${readFileSync(join(here, 'base.css'), 'utf8')}</style>
<body>${readFileSync(join(here, 'scenes', `${slug}.html`), 'utf8')}</body>`,
);

const chrome = spawn(CHROME, [
  '--headless=new', '--hide-scrollbars', '--force-device-scale-factor=1',
  '--window-size=1080,900', `--remote-debugging-port=${PORT}`,
  `--user-data-dir=${join(work, 'profile')}`, pathToFileURL(page).href,
], { stdio: 'ignore' });

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function target() {
  for (let i = 0; i < 60; i++) {
    try {
      const list = await (await fetch(`http://127.0.0.1:${PORT}/json`)).json();
      const t = list.find((x) => x.type === 'page');
      if (t) return t.webSocketDebuggerUrl;
    } catch {}
    await sleep(500);
  }
  throw new Error('no Chrome page target');
}

try {
  const ws = new WebSocket(await target());
  await new Promise((r) => (ws.onopen = r));
  let id = 0;
  const pending = new Map();
  ws.onmessage = ({ data }) => {
    const m = JSON.parse(data);
    if (m.id && pending.has(m.id)) pending.get(m.id)(m.result);
  };
  const send = (method, params = {}) =>
    new Promise((res) => {
      pending.set(++id, res);
      ws.send(JSON.stringify({ id, method, params }));
    });
  const run = (expression) =>
    send('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true });

  await send('Emulation.setDeviceMetricsOverride', { width: 1080, height: 900, deviceScaleFactor: 1, mobile: false });
  await send('Emulation.setDefaultBackgroundColorOverride', { color: { r: 0, g: 0, b: 0, a: 0 } });
  await run('document.fonts.ready.then(() => true)');
  await sleep(1500);
  // Keep the page awake: headless Chrome throttles an idle page to a crawl.
  await run('(function k(){requestAnimationFrame(k)})()');

  const frames = Math.round(FPS * SECONDS);
  for (let i = 0; i < frames; i++) {
    await run(
      `document.getAnimations().forEach(a => { a.pause(); a.currentTime = ${(i / FPS) * 1000}; })`,
    );
    const { data } = await send('Page.captureScreenshot', { format: 'png', fromSurface: true });
    writeFileSync(join(work, `f${String(i).padStart(4, '0')}.png`), Buffer.from(data, 'base64'));
  }
  ws.close();

  mkdirSync(out, { recursive: true });
  execFileSync('ffmpeg', [
    '-y', '-loglevel', 'error', '-framerate', String(FPS), '-i', join(work, 'f%04d.png'),
    '-c:v', 'libvpx-vp9', '-pix_fmt', 'yuva420p', '-b:v', '0', '-crf', '36',
    '-auto-alt-ref', '0', '-row-mt', '1', join(out, `${slug}.webm`),
  ]);
  execFileSync('ffmpeg', [
    '-y', '-loglevel', 'error', '-i', join(work, `f${String(frames - 1).padStart(4, '0')}.png`),
    '-c:v', 'libwebp', '-quality', '88', join(out, `${slug}.webp`),
  ]);
  console.log(`rendered ${slug}: ${frames} frames`);
} finally {
  chrome.kill();
  if (!process.argv.includes('--keep')) await sleep(1500), rmSync(work, { recursive: true, force: true, maxRetries: 5, retryDelay: 400 });
  else console.log('kept', work);
}
