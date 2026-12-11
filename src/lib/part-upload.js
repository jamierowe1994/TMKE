// ============================================================================
// Sending a big file to R2 in parts, patiently (Danielle for Jack, 11 Dec
// 2026: large uploads stopping part-way).
//
// Uploads already went up in parts, through the Worker's /create, /part and
// /complete. What stopped them was everything around the parts:
//
//   · The sign-in was read ONCE, when the file started, and sent with every
//     part. A sign-in lasts an hour. A file (or a batch of files) that took
//     longer had every later part refused, and three quick retries with the
//     same expired sign-in could not help.
//   · Every file dropped in went up at the same time, so twenty films shared
//     one connection, each part crawled, and the hour ran out sooner.
//   · Parts were 50 MB, so one hiccup re-sent 50 MB, three tries only.
//   · A failed file was lost: nothing could carry on from the parts that had
//     already arrived.
//
// So here: the sign-in is read fresh for every request (supabase renews it
// when it is close to running out) and renewed outright if the Worker refuses
// it; parts are smaller; each request is tried again with growing waits, and
// waits for the connection if the computer is offline; and a job keeps what it
// has sent, so running it again carries on from the next part.
//
// Used by Videography › Deliver work and the Creative Studio Library. The
// members' reel upload has its own routes and its own file (reel-upload.js).
// ============================================================================
import { supabase } from "./supabase.js";

// All parts but the last must be one size (R2's rule), at least 5 MB.
export const PART_SIZE = 16 * 1024 * 1024;
// How long to wait before trying a request again: seven tries over a minute.
const WAITS = [1000, 2000, 4000, 8000, 15000, 30000];

export class UploadError extends Error {
  constructor(step, status, part) {
    super(`Upload ${step} failed (${status || "no connection"})`);
    this.step = step;       // "start" | "part" | "finish"
    this.status = status;   // the HTTP status, or 0 when nothing came back
    this.part = part || 0;
  }
}

// What went wrong, for the person looking at the row.
export function describeUploadError(err, count) {
  if (!(err instanceof UploadError)) return (err && err.message) || "The upload failed.";
  const why = err.status === 0 ? "the connection dropped"
    : err.status === 401 || err.status === 403 ? `your sign-in was refused (${err.status}). Sign in again in another tab, then press Try again`
    : `the server answered ${err.status}`;
  if (err.step === "start") return `Couldn't start: ${why}.`;
  if (err.step === "finish") return `Every part arrived, but it couldn't be finished: ${why}.`;
  return `Stopped at part ${err.part} of ${count}: ${why}.`;
}

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const online = () => (typeof navigator === "undefined" || navigator.onLine !== false
  ? Promise.resolve()
  : new Promise((r) => window.addEventListener("online", r, { once: true })));

async function freshToken() {
  const { data } = await supabase.auth.getSession();
  return data && data.session ? data.session.access_token : "";
}
async function renewToken() { try { await supabase.auth.refreshSession(); } catch (_) { /* the next read says so */ } }

// One request. Settles with the status whatever it is; fails only when
// nothing came back at all.
function send(method, url, token, body, isJson, onLoaded) {
  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open(method, url);
    xhr.setRequestHeader("Authorization", "Bearer " + token);
    if (isJson) xhr.setRequestHeader("Content-Type", "application/json");
    if (onLoaded) xhr.upload.onprogress = (e) => { if (e.lengthComputable) onLoaded(e.loaded); };
    xhr.onload = () => { let data = null; try { data = JSON.parse(xhr.responseText); } catch (_) {} resolve({ status: xhr.status, data }); };
    xhr.onerror = () => reject(new Error("network"));
    xhr.onabort = () => reject(new Error("network"));
    xhr.send(body);
  });
}

// Try one request until it works: a fresh sign-in each time, renewed once if
// it is refused, and a growing wait between tries.
async function patient(step, part, tries, onRetry, request) {
  let last = new UploadError(step, 0, part);
  for (let a = 0; a < tries; a++) {
    if (a) { if (onRetry) onRetry(a); await sleep(WAITS[Math.min(a - 1, WAITS.length - 1)]); }
    await online();
    try {
      let token = await freshToken();
      if (!token) { last = new UploadError(step, 401, part); continue; }
      let r = await request(token);
      if (r.status === 401 || r.status === 403) {
        await renewToken();
        token = await freshToken();
        if (token) r = await request(token);
      }
      if (r.status >= 200 && r.status < 300 && r.data) return r.data;
      last = new UploadError(step, r.status, part);
      if (r.status === 400 || r.status === 404) break;   // waiting won't mend it
    } catch (_) { last = new UploadError(step, 0, part); }
  }
  throw last;
}

// A file on its way. run() sends it; called again after a failure, it carries
// on from the next part that hasn't arrived.
//   worker      the Worker's address
//   createBody  what /create is told (a prefix, or a booking and category)
//   onProgress  (bytes sent, part number, parts in all)
//   onNote      a few words when it is trying something again
export function partUpload({ worker, file, createBody, partSize = PART_SIZE, onProgress, onNote }) {
  const st = { key: "", uploadId: "", parts: [], done: 0, result: null };
  const count = Math.max(1, Math.ceil(file.size / partSize));
  const sent = () => Math.min(file.size, st.done * partSize);
  async function run() {
    if (st.result) return st.result;
    if (!st.uploadId) {
      const c = await patient("start", 0, 3, null, (t) => send("POST", `${worker}/create`, t, JSON.stringify(createBody), true));
      if (!c.key || !c.uploadId) throw new UploadError("start", 500, 0);
      st.key = c.key; st.uploadId = c.uploadId;
    }
    while (st.done < count) {
      const n = st.done + 1;
      const blob = file.slice(st.done * partSize, Math.min(n * partSize, file.size));
      const base = sent();
      const url = `${worker}/part?key=${encodeURIComponent(st.key)}&uploadId=${encodeURIComponent(st.uploadId)}&partNumber=${n}`;
      const res = await patient("part", n, WAITS.length + 1, (a) => { if (onNote) onNote(`Trying part ${n} of ${count} again (${a})`); },
        (t) => send("PUT", url, t, blob, false, (loaded) => { if (onProgress) onProgress(base + loaded, n, count); }));
      if (!res.etag) throw new UploadError("part", 500, n);
      st.parts.push({ partNumber: n, etag: res.etag });
      st.done = n;
      if (onProgress) onProgress(sent(), n, count);
    }
    const fin = await patient("finish", 0, 4, null, (t) => send("POST", `${worker}/complete`, t, JSON.stringify({ key: st.key, uploadId: st.uploadId, parts: st.parts }), true));
    st.result = { key: st.key, size: (fin && fin.size) || file.size };
    return st.result;
  }
  return { run, count, started: () => !!st.uploadId };
}

// So many at a time, the rest wait their turn: line(job) returns job's promise.
export function uploadLine(limit) {
  let active = 0;
  const waiting = [];
  const next = () => {
    if (active >= limit || !waiting.length) return;
    active++;
    const { job, resolve, reject } = waiting.shift();
    Promise.resolve().then(job).then(resolve, reject).finally(() => { active--; next(); });
  };
  return (job) => new Promise((resolve, reject) => { waiting.push({ job, resolve, reject }); next(); });
}

// The sign-in for a request made after a long upload (a thumbnail, say).
export { freshToken };
