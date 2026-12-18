/* Puts the guide on the site. Edit the files in this folder, then run from the project root:
     node docs/strategy-guide-2027/publish.mjs
   It makes, and nothing else should edit:
     public/strategy-2027/            the guide's script and styles (named by their contents, so nobody is served an old copy), pictures and PDF
     src/data/strategy-guide-page.json   the page itself, drawn by src/pages/account/strategy.astro
     worker/src/strategy-guide.js        the questions and the sums, for the Worker that writes the strategy
   Then build, commit, push, and deploy the Worker. edits.json (her edits on the draft) is applied here, so it never has to be folded in. */
import { readFileSync, writeFileSync, mkdirSync, readdirSync, rmSync, copyFileSync, existsSync } from "node:fs";
import { createHash } from "node:crypto";
const here = new URL("./", import.meta.url), root = new URL("../../", import.meta.url);
const read = (f) => readFileSync(new URL(f, here), "utf8");
const out = new URL("public/strategy-2027/", root), BASE = "/strategy-2027/", PDF = "Creating-Your-2027-Marketing-Strategy.pdf";
mkdirSync(new URL("img/", out), { recursive: true });

const html = read("index.html"), edits = existsSync(new URL("edits.json", here)) ? JSON.parse(read("edits.json")) : {};
const style = html.match(/<style>([\s\S]*?)<\/style>/)[1];
const bodyAll = html.slice(html.indexOf("<body>") + 6, html.lastIndexOf("</body>"));
const scripts = [...bodyAll.matchAll(/<script src="([^"]+)"><\/script>/g)].map((m) => m[1]);
const inline = bodyAll.match(/<script>([\s\S]*)<\/script>/)[1];
const at = (s) => s.replace(/(["'(])img\//g, `$1${BASE}img/`).replaceAll(`'${PDF}'`, `'${BASE}${PDF}'`);

const js = at([...scripts.map(read), `window.GUIDE_EDITS=${JSON.stringify(edits)};`, inline].join("\n;\n"));
const css = at(style + "\n" + read("strategy-doc.css"));
const name = (kind, s) => `guide-${createHash("sha1").update(s).digest("hex").slice(0, 10)}.${kind}`;
const files = { js: name("js", js), css: name("css", css) };
for (const f of readdirSync(out)) if (/^guide-.*\.(js|css)$/.test(f)) rmSync(new URL(f, out));
writeFileSync(new URL(files.js, out), js); writeFileSync(new URL(files.css, out), css);

const body = at(bodyAll.replace(/<script[\s\S]*<\/script>/, "")).trim();
for (const f of readdirSync(new URL("img/", here))) {
  const used = js.includes("img/" + f) || css.includes("img/" + f) || body.includes("img/" + f) || new RegExp(`["':]${f.replace(/\.\w+$/, "")}["']`).test(js) || f.startsWith("svc-");
  if (used) copyFileSync(new URL("img/" + f, here), new URL("img/" + f, out)); else console.log("not used:", f);
}
copyFileSync(new URL(PDF, here), new URL(PDF, out));
writeFileSync(new URL("src/data/strategy-guide-page.json", root), JSON.stringify({ js: BASE + files.js, css: BASE + files.css, body }, null, 1) + "\n");

writeFileSync(new URL("worker/src/strategy-guide.js", root), `// Made by docs/strategy-guide-2027/publish.mjs. Don't edit by hand: the guide's own questions, prices and sums,
// so the Worker checks a strategy exactly as the guide would.
const window = {};
${["content.js", "service-catalogue.js", "strategy-calc.js", "strategy-facts.js"].map(read).join("\n;\n")}
;
const EDITS = ${JSON.stringify(Object.fromEntries(Object.entries(edits).filter(([k]) => k.startsWith("sections."))))};
for (const k in EDITS) { const ps = k.split("."); let o = window.GUIDE; for (let i = 0; i < ps.length - 1 && o; i++) o = o[ps[i]]; if (o) o[ps[ps.length - 1]] = EDITS[k]; }
export const SECTIONS = window.GUIDE.sections;
export const SERVICES = window.SERVICE_CATALOGUE;
export const { StrategyCalc, strategyFacts, strategyBuild, strategyFigures, strategyCover } = window;
`);
console.log("Published:", files.js, files.css);
