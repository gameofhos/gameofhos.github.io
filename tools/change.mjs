/* Add or remove bingo squares while the game is on. Edits changes.json; push it to main and open phones pick it up.
   node tools/change.mjs add "Text" [--cat "Around the House"] [--quote | --sing] [--who home|away] [--cards]
   node tools/change.mjs remove "Text" [--new-only]
   add --cards also puts it on a random unmarked square of every open card. remove also swaps it off open cards
   (unmarked squares only) unless --new-only. --who away = only the players in Switzerland, home = only everyone else. */
import {readFileSync, writeFileSync} from "node:fs";
const at = f => new URL("../" + f, import.meta.url), read = f => readFileSync(at(f), "utf8");
const slug = t => t.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 80) || "item";
const die = m => { console.error(m); process.exit(1); };
const CATS = ["TV & Movies", "Commercials", "Football", "Around the House", "Sing-Along ♪"];

const [op, raw, ...rest] = process.argv.slice(2);
const usage = 'Usage: change.mjs add "Text" [--cat C] [--quote|--sing] [--who home|away] [--cards]\n       change.mjs remove "Text" [--new-only]\nCategories: ' + CATS.join(", ");
if (!["add", "remove"].includes(op) || !raw || raw.startsWith("--")) die(usage);
const o = {};
for (let i = 0; i < rest.length; i++) {
  const k = rest[i].replace(/^--/, "");
  if (["cat", "who"].includes(k)) o[k] = rest[++i];
  else if (["quote", "sing", "cards", "new-only"].includes(k)) o[k] = true;
  else die(`Unknown option ${rest[i]}\n${usage}`);
}
if (o.who && !["home", "away"].includes(o.who)) die("--who must be home or away");

const file = JSON.parse(read("changes.json")), t = raw.trim().replace(/\s+/g, " ");
const items = [...read("index.html").matchAll(/^  (\{"t": .*\}),?$/gm)].map(m => JSON.parse(m[1]));
const abroad = [...read("abroad.js").matchAll(/^    \{t: ("(?:[^"\\]|\\.)*")/gm)].map(m => ({t: JSON.parse(m[1])}));
const known = [...items, ...abroad, ...file.changes.filter(c => c.op === "add")];
const hit = known.find(x => slug(x.t) === slug(t));
const c = {id: Date.now().toString(36), at: Date.now(), op, t: hit ? hit.t : t};
if (op === "remove") {
  if (!hit) {
    const near = [...new Set(known.map(x => x.t))].filter(x => slug(t).split("-").some(w => w.length > 3 && slug(x).includes(w)));
    die(`"${t}" isn't on the list.` + (near.length ? " Close: " + near.join(" | ") : ""));
  }
  if (!o["new-only"]) c.cards = true;
} else {
  if (t.length > 60) die(`Too long for a square (${t.length} characters, 60 at most).`);
  c.cat = o.cat || (hit && hit.cat) || (o.sing ? "Sing-Along ♪" : "Around the House");
  if (!CATS.includes(c.cat) && !(hit && hit.cat === c.cat)) die("Category must be one of: " + CATS.join(", "));
  if (o.quote || (hit && hit.q)) c.q = 1;
  if (o.sing || c.cat.startsWith("Sing") || (hit && hit.s)) c.s = 1;
  if (o.who) c.who = o.who;
  if (o.cards) c.cards = true;
}
file.changes.push(c);
writeFileSync(at("changes.json"), '{"changes": [\n' + file.changes.map(x => "  " + JSON.stringify(x)).join(",\n") + "\n]}\n");
console.log(JSON.stringify(c));
