// The Marketing Experts 404: one wide render of Nowhere Lane (Danielle, 16 Dec).
// Nano Banana Pro text-to-image via fal.ai; key from ~/.tmke-image-test.env.
import fs from "node:fs"; import path from "node:path"; import os from "node:os"; import { fileURLToPath } from "node:url";
const HERE = path.dirname(fileURLToPath(import.meta.url));
const key = /FAL_KEY=(\S+)/.exec(fs.readFileSync(path.join(os.homedir(), ".tmke-image-test.env"), "utf8"))[1];
const PROMPT = `A wide, straight-on, eye-level view of a quiet street of elegant British Georgian townhouses, rendered as a polished stylised 3D render, like a high-end life-simulation game build: soft global illumination, gentle ambient occlusion, real brick and stone texture, crisp detail, slightly idealised and charming but believable.
Colour: a calm muted palette only — soft greige and dusty mauve-taupe brick, warm off-white and pale stone stucco, linen, deep wine-burgundy and near-black front doors, black iron railings and balconettes, slate-grey roofs, muted sage-grey planting with a few small white roses. Overcast soft daylight, low contrast, no saturated colours, no blue sky.
The terrace: a continuous row of about seven townhouses, a mix of three-storey and two-storey with slate mansard roofs and dormer windows, chimney stacks with clay pots set near the left party wall of each house. Painted stucco ground floors, tall white-framed sash windows, iron balconettes on the first floor, columned porticos over panelled front doors with semicircular fanlights, stone steps up to each door with black handrails, black spear-topped railings along the front, climbing roses, slim clipped cypress trees and bay trees in pots, wall lanterns, Victorian black lamp posts on the pavement, clean pale paving slabs and a kerb along the bottom.
Exactly in the centre of the row there is one missing house: an empty overgrown plot with a low white picket fence, rough grass and a small tree, and a deep wine-coloured estate agent's board on a post, tilted slightly, that reads "OFF THE MARKET" in clean white capitals with "No. 404" smaller beneath.
The sky above the roofs is a completely plain flat very pale warm grey (#f4f2f1), no clouds, no gradient, no other buildings or trees behind the terrace. No people, no cars, no other text anywhere, no logos, no border.`;
const r = await fetch("https://fal.run/fal-ai/nano-banana-pro", { method: "POST", headers: { Authorization: `Key ${key}`, "Content-Type": "application/json" },
  body: JSON.stringify({ prompt: PROMPT, aspect_ratio: "21:9", resolution: "2K", num_images: 2, output_format: "png" }) });
const txt = await r.text(); if (!r.ok) { console.error(r.status, txt.slice(0, 400)); process.exit(1); }
const ims = JSON.parse(txt).images || [];
let i = fs.readdirSync(path.join(HERE, "out")).length;
for (const im of ims) { const bin = im.url.startsWith("data:") ? Buffer.from(im.url.split(",")[1], "base64") : Buffer.from(await (await fetch(im.url)).arrayBuffer()); const f = path.join(HERE, "out", `street-${++i}.png`); fs.writeFileSync(f, bin); console.log(f, im.width, im.height); }
