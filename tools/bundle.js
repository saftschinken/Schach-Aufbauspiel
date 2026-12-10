// Baut public/spiel/ zu EINER eigenständigen HTML-Datei (CSS und JS eingebettet).
// Aufruf: node tools/bundle.js [ausgabedatei]   (Standard: spiel-bundle.html)
const fs = require("node:fs");
const path = require("node:path");
const dir = path.join(__dirname, "..", "public", "spiel");
let html = fs.readFileSync(path.join(dir, "index.html"), "utf8");
html = html.replace(/<link rel="stylesheet" href="([^"]+)">/, (_, f) => `<style>\n${fs.readFileSync(path.join(dir, f), "utf8")}\n</style>`);
html = html.replace(/<script src="([^"]+)"><\/script>/g, (_, f) => `<script>\n${fs.readFileSync(path.join(dir, f), "utf8")}\n</script>`);
const out = process.argv[2] || "spiel-bundle.html";
fs.writeFileSync(out, html);
console.log(`${out}: ${(html.length / 1024).toFixed(0)} KB`);
