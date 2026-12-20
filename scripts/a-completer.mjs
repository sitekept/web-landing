#!/usr/bin/env node
/** Liste tout ce qui porte la mention « À COMPLÉTER ». Usage : `pnpm a-completer`. */
import { readdirSync, readFileSync } from "node:fs";

for (const folder of ["content/realisations", "content/offres"]) {
  for (const file of readdirSync(folder).sort()) {
    const data = JSON.parse(readFileSync(`${folder}/${file}`, "utf8"));
    if (!data.aCompleter?.length) continue;
    console.log(`\n${folder}/${file}${data.publie === false ? " (non publiée)" : ""}`);
    for (const item of data.aCompleter) console.log(`  - ${item}`);
  }
}

console.log("\nmessages/fr.json");
for (const line of readFileSync("messages/fr.json", "utf8").split("\n")) {
  if (/À COMPLÉTER/i.test(line)) console.log(`  - ${line.trim()}`);
}
