// A short video of the man walking side-on, camera tracking him, so one full
// stride can be taken out as frames (Danielle, 16 Dec). Kling via fal.ai queue.
import fs from "node:fs"; import path from "node:path"; import os from "node:os"; import { fileURLToPath } from "node:url";
const HERE = path.dirname(fileURLToPath(import.meta.url));
const key = /FAL_KEY=(\S+)/.exec(fs.readFileSync(path.join(os.homedir(), ".tmke-image-test.env"), "utf8"))[1];
const MODEL = "fal-ai/kling-video/v2.1/standard/image-to-video";
const img = "data:image/jpeg;base64," + fs.readFileSync(path.join(HERE, "out", "man-start.jpg")).toString("base64");
const H = { Authorization: `Key ${key}`, "Content-Type": "application/json" };
const body = { prompt: "The man walks steadily to the right in exact side profile at a relaxed natural pace, arms swinging gently. The camera tracks smoothly alongside him at the same speed, so he stays in the centre of the frame the whole time. Plain pure white background throughout, no floor, no shadows, no other objects, constant soft lighting. He keeps walking for the whole clip.", image_url: img, duration: "5", negative_prompt: "turning around, facing camera, stopping, background scenery, floor, shadow, text, blur, morphing" };
const q = await (await fetch(`https://queue.fal.run/${MODEL}`, { method: "POST", headers: H, body: JSON.stringify(body) })).json();
if (!q.request_id) { console.error(JSON.stringify(q).slice(0, 400)); process.exit(1); }
console.log("queued", q.request_id);
for (;;) {
  await new Promise((r) => setTimeout(r, 8000));
  const s = await (await fetch(q.status_url, { headers: H })).json();
  if (s.status === "COMPLETED") break;
  if (s.status !== "IN_QUEUE" && s.status !== "IN_PROGRESS") { console.error(JSON.stringify(s).slice(0, 400)); process.exit(1); }
}
const res = await (await fetch(q.response_url, { headers: H })).json();
const url = res.video?.url; if (!url) { console.error(JSON.stringify(res).slice(0, 400)); process.exit(1); }
const f = path.join(HERE, "out", "walk-1.mp4"); fs.writeFileSync(f, Buffer.from(await (await fetch(url)).arrayBuffer())); console.log(f);
