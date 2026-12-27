import { readFile, writeFile } from "node:fs/promises";
const src = new URL("../practice/src/", import.meta.url);
const target = new URL("../practice/Recall.html", import.meta.url);
const read = file => readFile(new URL(file,src),"utf8");
const compiled = await read("page.html");
let html = compiled;
for (const [marker, file] of [
  ["<!--DATA-->","questions.json"],
  ["/*ENGINE*/","recall.cjs"],
  ["/*UI*/","app.js"]
]) {
  let text = await read(file);
  if (file.endsWith(".json")) text = JSON.stringify(JSON.parse(text)).replaceAll("<","\\u003c");
  if (/<\/script/i.test(text) || html.split(marker).length !== 2) throw Error(file);
  html = html.replace(marker, () => "\n" + text + "\n");
}
if (process.argv.includes("--check")) {
  if (await readFile(target, "utf8") !== html) throw Error("Run node scripts/build.mjs");
  console.log("Recall.html matches the source files.");
} else await writeFile(target,html);
