// The walker as a render to match the street (Danielle, 16 Dec): one sheet with a
// walk cycle side-on and a back view scratching his head. Style taken from street-1.
import fs from "node:fs"; import path from "node:path"; import os from "node:os"; import { fileURLToPath } from "node:url";
const HERE = path.dirname(fileURLToPath(import.meta.url));
const key = /FAL_KEY=(\S+)/.exec(fs.readFileSync(path.join(os.homedir(), ".tmke-image-test.env"), "utf8"))[1];
const ref = "data:image/png;base64," + fs.readFileSync(path.join(HERE, "out", "street-1.png")).toString("base64");
const PROMPT = `Character turnaround sheet for a game, in exactly the same polished stylised 3D render style, lighting and muted colours as the reference street (soft global illumination, gentle ambient occlusion). Do not include the street or any buildings.
One man in his thirties, slim, short dark hair, wearing a knee-length camel wool overcoat, a deep wine-burgundy scarf, charcoal trousers and dark brown leather shoes. The same man, same size, shown 9 times in one straight row, evenly spaced with clear gaps between them, all full body from head to toe, feet all on the same baseline, nothing overlapping or cut off:
poses 1 to 8: exact side view facing right, a smooth natural walk cycle in order (right heel strike, loading, passing, push-off, left heel strike, loading, passing, push-off), arms swinging naturally opposite to the legs;
pose 9: seen from directly behind, standing still, his right hand raised scratching the back of his head, puzzled.
Background: completely plain flat pure white, no floor, no shadows on the ground, no text, no labels, no numbers, no grid.`;
const r = await fetch("https://fal.run/fal-ai/nano-banana-pro/edit", { method: "POST", headers: { Authorization: `Key ${key}`, "Content-Type": "application/json" },
  body: JSON.stringify({ prompt: PROMPT, image_urls: [ref], aspect_ratio: "21:9", resolution: "2K", num_images: 1, output_format: "png" }) });
const txt = await r.text(); if (!r.ok) { console.error(r.status, txt.slice(0, 400)); process.exit(1); }
let i = fs.readdirSync(path.join(HERE, "out")).filter((f) => f.startsWith("man-")).length;
for (const im of JSON.parse(txt).images || []) { const bin = im.url.startsWith("data:") ? Buffer.from(im.url.split(",")[1], "base64") : Buffer.from(await (await fetch(im.url)).arrayBuffer()); const f = path.join(HERE, "out", `man-${++i}.png`); fs.writeFileSync(f, bin); console.log(f, im.width, im.height); }
