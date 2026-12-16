// Cuts man-1.png into a sprite strip: white background flooded out from the
// edges, figures found by empty columns, each aligned on the feet and torso.
const sharp = require(process.cwd() + "/node_modules/sharp");
(async () => {
  const [src, out] = process.argv.slice(2);
  const { data, info } = await sharp(src).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  const W = info.width, H = info.height;
  const white = (p) => data[p * 4] > 236 && data[p * 4 + 1] > 236 && data[p * 4 + 2] > 236;
  const bg = new Uint8Array(W * H), st = [];
  for (let x = 0; x < W; x++) { st.push(x); st.push((H - 1) * W + x); }
  for (let y = 0; y < H; y++) { st.push(y * W); st.push(y * W + W - 1); }
  while (st.length) { const p = st.pop(); if (bg[p] || !white(p)) continue; bg[p] = 1; const x = p % W, y = (p / W) | 0;
    if (x) st.push(p - 1); if (x < W - 1) st.push(p + 1); if (y) st.push(p - W); if (y < H - 1) st.push(p + W); }
  for (let p = 0; p < W * H; p++) if (bg[p]) data[p * 4 + 3] = 0;
  // Soft edge: partly-white pixels next to the background get partial alpha.
  for (let y = 1; y < H - 1; y++) for (let x = 1; x < W - 1; x++) { const p = y * W + x; if (bg[p]) continue;
    if (bg[p - 1] || bg[p + 1] || bg[p - W] || bg[p + W]) { const m = Math.min(data[p * 4], data[p * 4 + 1], data[p * 4 + 2]); data[p * 4 + 3] = Math.max(60, Math.min(255, (255 - m) * 4)); } }
  // Figures = runs of columns with enough solid pixels.
  const col = new Array(W).fill(0);
  for (let x = 0; x < W; x++) for (let y = 0; y < H; y++) if (data[(y * W + x) * 4 + 3] > 128) col[x]++;
  const runs = []; let s = -1;
  for (let x = 0; x <= W; x++) { const on = x < W && col[x] > 3; if (on && s < 0) s = x; if (!on && s >= 0) { if (x - s > 40) runs.push([s, x]); s = -1; } }
  console.log("figures", runs.length, runs);
  const figs = runs.map(([a, b]) => {
    let top = H, bot = 0, tx = 0, tn = 0;
    for (let y = 0; y < H; y++) for (let x = a; x < b; x++) if (data[(y * W + x) * 4 + 3] > 128) { if (y < top) top = y; if (y > bot) bot = y; }
    const t0 = top + (bot - top) * 0.2, t1 = top + (bot - top) * 0.45;
    for (let y = Math.round(t0); y < t1; y++) for (let x = a; x < b; x++) if (data[(y * W + x) * 4 + 3] > 128) { tx += x; tn++; }
    return { a, b, top, bot, cx: tx / tn };
  });
  const hMax = Math.max(...figs.map((f) => f.bot - f.top)) + 4;
  const half = Math.ceil(Math.max(...figs.map((f) => Math.max(f.cx - f.a, f.b - f.cx)))) + 4;
  const cw = half * 2, ch = hMax;
  const sheet = Buffer.alloc(cw * figs.length * ch * 4);
  figs.forEach((f, i) => { for (let y = f.top; y <= f.bot; y++) for (let x = f.a; x < f.b; x++) {
    const dy = ch - 2 - (f.bot - y), dx = Math.round(i * cw + half + (x - f.cx)); if (dx < i * cw || dx >= (i + 1) * cw || dy < 0) continue;
    const s4 = (y * W + x) * 4, d4 = (dy * cw * figs.length + dx) * 4; for (let k = 0; k < 4; k++) sheet[d4 + k] = data[s4 + k]; } });
  const scale = 260 / ch; // 260px tall frames are plenty on screen
  await sharp(sheet, { raw: { width: cw * figs.length, height: ch, channels: 4 } }).resize(Math.round(cw * figs.length * scale), 260).webp({ quality: 88, alphaQuality: 95 }).toFile(out);
  console.log(JSON.stringify({ frames: figs.length, cellW: Math.round(cw * scale), cellH: 260, ratio: cw / ch }));
})();
