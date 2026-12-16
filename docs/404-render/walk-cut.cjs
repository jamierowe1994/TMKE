// Takes one full stride out of walk-1.mp4's frames (extracted to PNGs), cuts the
// white away, lines each frame up on the torso and feet, and writes the sprite
// strip with the back view (from man-1.png) as the last frame.
const sharp = require(process.cwd() + "/node_modules/sharp");
const fs = require("fs"), path = require("path");
const [dir, sheetSrc, out, nOut] = process.argv.slice(2); // then optional start + period
async function cut(buf) {
  const { data, info } = await sharp(buf).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  const W = info.width, H = info.height;
  const white = (p) => data[p * 4] > 228 && data[p * 4 + 1] > 228 && data[p * 4 + 2] > 228;
  const bg = new Uint8Array(W * H), st = [];
  for (let x = 0; x < W; x++) { st.push(x); st.push((H - 1) * W + x); }
  for (let y = 0; y < H; y++) { st.push(y * W); st.push(y * W + W - 1); }
  while (st.length) { const p = st.pop(); if (bg[p] || !white(p)) continue; bg[p] = 1; const x = p % W, y = (p / W) | 0;
    if (x) st.push(p - 1); if (x < W - 1) st.push(p + 1); if (y) st.push(p - W); if (y < H - 1) st.push(p + W); }
  // White the flood can't reach (between the legs, under an arm) goes too:
  // nothing he wears is white.
  for (let p = 0; p < W * H; p++) if (!bg[p] && data[p * 4] > 236 && data[p * 4 + 1] > 236 && data[p * 4 + 2] > 236) bg[p] = 1;
  for (let p = 0; p < W * H; p++) if (bg[p]) data[p * 4 + 3] = 0;
  for (let y = 1; y < H - 1; y++) for (let x = 1; x < W - 1; x++) { const p = y * W + x; if (bg[p]) continue;
    if (bg[p - 1] || bg[p + 1] || bg[p - W] || bg[p + W]) { const m = Math.min(data[p * 4], data[p * 4 + 1], data[p * 4 + 2]); data[p * 4 + 3] = Math.max(60, Math.min(255, (255 - m) * 4)); } }
  // Drop small specks: keep the largest connected blob's bounding columns only.
  let top = H, bot = 0, l = W, r = 0;
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (data[(y * W + x) * 4 + 3] > 128) { const c = 0; }
  const col = new Array(W).fill(0); for (let x = 0; x < W; x++) for (let y = 0; y < H; y++) if (data[(y * W + x) * 4 + 3] > 128) col[x]++;
  // main run of columns around the busiest column
  let peak = col.indexOf(Math.max(...col)); l = peak; r = peak; while (l > 0 && col[l - 1] > 0) l--; while (r < W - 1 && col[r + 1] > 0) r++;
  for (let p = 0; p < W * H; p++) { const x = p % W; if (x < l || x > r) data[p * 4 + 3] = 0; }
  for (let y = 0; y < H; y++) for (let x = l; x <= r; x++) if (data[(y * W + x) * 4 + 3] > 128) { if (y < top) top = y; if (y > bot) bot = y; }
  // Keep only what joins up with him (drops stray specks on the floor).
  { const keep = new Uint8Array(W * H), st2 = [], sy = Math.round(top + (bot - top) * 0.35);
    for (let x = l; x <= r; x++) if (data[(sy * W + x) * 4 + 3] > 128) st2.push(sy * W + x);
    while (st2.length) { const p = st2.pop(); if (keep[p] || data[p * 4 + 3] === 0) continue; keep[p] = 1; const x = p % W, y = (p / W) | 0;
      if (x) st2.push(p - 1); if (x < W - 1) st2.push(p + 1); if (y) st2.push(p - W); if (y < H - 1) st2.push(p + W); }
    for (let p = 0; p < W * H; p++) if (!keep[p]) data[p * 4 + 3] = 0; }
  let tx = 0, tn = 0; const t0 = top + (bot - top) * 0.2, t1 = top + (bot - top) * 0.45;
  for (let y = Math.round(t0); y < t1; y++) for (let x = l; x <= r; x++) if (data[(y * W + x) * 4 + 3] > 128) { tx += x; tn++; }
  return { data, W, H, top, bot, l, r, cx: tx / tn };
}
// Silhouette of the legs (bottom 45%), torso-aligned, for finding the stride.
function legSig(f) {
  const N = 64, M = 32, sig = new Float32Array(N * M), h = f.bot - f.top, y0 = f.top + h * 0.55;
  for (let j = 0; j < M; j++) for (let i = 0; i < N; i++) {
    const y = Math.round(y0 + (j + 0.5) / M * h * 0.45), x = Math.round(f.cx + (i / N - 0.5) * h * 0.6);
    sig[j * N + i] = x >= 0 && x < f.W && y < f.H ? f.data[(y * f.W + x) * 4 + 3] / 255 : 0; }
  return sig;
}
(async () => {
  const files = fs.readdirSync(dir).filter((f) => /^f\d+\.png$/.test(f)).sort();
  const frames = []; for (const f of files) frames.push(await cut(fs.readFileSync(path.join(dir, f))));
  const sigs = frames.map(legSig), d = (a, b) => { let s = 0; for (let k = 0; k < a.length; k++) s += Math.abs(sigs[a][k] - sigs[b][k]); return s; };
  // Best loop: start i in the middle second, period p 18..34 frames (a full two-step cycle).
  let best = null;
  for (let i = 24; i < 60; i++) for (let p = 18; p <= 34; p++) { if (i + p >= frames.length) continue; const s = d(i, i + p) + 0.5 * d(i + 1, i + p + 1); if (!best || s < best.s) best = { i, p, s }; }
  // A hand-checked loop wins (leg spread is narrowest at frames 11, 28 and 45:
  // 11 to 45 is one full two-step cycle).
  if (process.argv[6]) best = { i: +process.argv[6], p: +process.argv[7], s: "given" };
  console.log("loop", best);
  const n = +nOut || best.p, pick = []; for (let k = 0; k < n; k++) pick.push(frames[best.i + Math.round(k * best.p / n)]);
  // The back view from the sheet.
  const sheet = await sharp(sheetSrc).extract({ left: 2731, top: 0, width: 369, height: (await sharp(sheetSrc).metadata()).height }).flatten({ background: "#fff" }).png().toBuffer();
  const back = await cut(sheet);
  // Heights: walking frames vary a little with the stride; scale all to the median.
  const hs = pick.map((f) => f.bot - f.top).sort((a, b) => a - b), hMed = hs[hs.length >> 1];
  const ch = 300, scaleOf = (f, isBack) => (ch - 8) / (isBack ? (back.bot - back.top) * 1.0 : hMed) * (isBack ? 1 : 1);
  // The video's own framing, not each frame re-centred: one shared torso line and
  // ground line for every walking frame, so nothing jitters.
  const med = (a) => a.slice().sort((p, q) => p - q)[a.length >> 1];
  const cxF = med(pick.map((f) => f.cx)), botF = med(pick.map((f) => f.bot));
  pick.forEach((f) => { f.cx = cxF; f.bot = botF; });
  const all = pick.map((f) => [f, scaleOf(f, false)]).concat([[back, scaleOf(back, true)]]);
  const half = Math.ceil(Math.max(...all.map(([f, s]) => Math.max(f.cx - f.l, f.r - f.cx) * s))) + 4, cw = half * 2;
  const sheetOut = Buffer.alloc(cw * all.length * ch * 4);
  all.forEach(([f, s], i) => {
    // Feet: walking frames sit on the median bottom (the planted foot); back view on its own.
    for (let dy = 0; dy < ch; dy++) for (let dx = 0; dx < cw; dx++) {
      const sy = Math.round(f.bot - (ch - 4 - dy) / s), sx = Math.round(f.cx + (dx - half) / s);
      if (sy < 0 || sy >= f.H || sx < f.l || sx > f.r) continue;
      const s4 = (sy * f.W + sx) * 4, d4 = (dy * cw * all.length + i * cw + dx) * 4;
      for (let k = 0; k < 4; k++) sheetOut[d4 + k] = f.data[s4 + k]; }
  });
  await sharp(sheetOut, { raw: { width: cw * all.length, height: ch, channels: 4 } }).webp({ quality: 86, alphaQuality: 95 }).toFile(out);
  // How far the ground moves under him between one frame and the next (the camera
  // tracks him, so the planted foot slides back): matched on the soles' rows.
  // The page moves him by exactly this much per frame, so the foot stays put.
  const sole = (f, y) => { const a = new Float32Array(f.W); for (let x = 0; x < f.W; x++) { const q = (y * f.W + x) * 4; a[x] = f.data[q + 3] > 128 && (f.data[q] + f.data[q + 1] + f.data[q + 2]) / 3 < 120 ? 1 : 0; } return a; };
  const step = (A, B) => { let bs = -1, b = 0; for (let sh = -24; sh <= 8; sh++) { let sc = 0; for (let y = botF - 7; y <= botF; y++) { const a = sole(A, y), c = sole(B, y); for (let x = 24; x < A.W - 24; x++) sc += a[x] * c[x + sh]; } if (sc > bs) { bs = sc; b = sh; } } return -b; };
  const s0 = scaleOf(pick[0], false), adv = [];
  for (let k = 0; k < n; k++) { let px = 0; const a = best.i + Math.round(k * best.p / n), b = best.i + Math.round((k + 1) * best.p / n); for (let v = a; v < b; v++) px += step(frames[v], frames[v + 1]); adv.push(+(px * s0).toFixed(2)); }
  console.log(JSON.stringify({ frames: all.length, walk: n, cellW: cw, cellH: ch, fps: 24, loopSeconds: best.p / 24, advanceCellPx: adv }));
})();
