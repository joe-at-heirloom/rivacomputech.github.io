/**
 * npm test: checks that the site's facts and links still agree with each other. No dependencies.
 *
 *  1. Phone, email, call hours, slogan and reply time are the same everywhere they appear: no old number or address is left,
 *     and rivaOS's copy of the services, comparison, steps, health check, bio and script matches the home page.
 *  2. Nothing visitors read still carries old facts (holiday hours, "business day", the Gmail address).
 *  3. Every internal link, image, font and #anchor points at something that exists.
 *  4. Every first-aid guide is wired up: a button, a panel, a rule in the word matcher, a line in llms.txt.
 *  5. The files that other things depend on are still here.
 *  6. The scripts inside the pages have no typing mistakes: a missing bracket would stop everything on the page.
 */
import { readFileSync, existsSync, statSync, readdirSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { join } from "node:path";
import { Script } from "node:vm";

const PUB = join(fileURLToPath(new URL(".", import.meta.url)), "..", "public");
const read = f => readFileSync(join(PUB, f), "utf8");
const problems = [], notes = [];
const check = (ok, msg) => { if (!ok) problems.push(msg); };
const text = s => s.replace(/<[^>]+>/g, "").replace(/&nbsp;/g, " ").replace(/&amp;/g, "&").replace(/&gt;/g, ">").replace(/&lt;/g, "<").replace(/\s+/g, " ").trim();

const home = read("index.html"), llms = read("llms.txt"), desktop = read("desktop/index.html"), card = read("card.html"),
  core = read("os/core.js"), content = read("os/content.js");
const business = JSON.parse(home.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)[1])["@graph"].find(n => n["@type"] === "ProfessionalService");

/* ── 1. facts: the structured data at the top of index.html is what everything else is compared with ── */
const EMAIL = business.email, TEL = business.telephone.replace(/-/g, "");
const spoken = tel => `(${tel.slice(-10, -7)}) ${tel.slice(-7, -4)}-${tel.slice(-4)}`, PHONE = spoken(TEL);
for (const [name, s] of Object.entries({ "index.html": home, "llms.txt": llms, "desktop/index.html": desktop, "os/core.js": core })) {
  check(s.includes(EMAIL), `${name}: the email ${EMAIL} is missing.`);
  check(s.includes(PHONE), `${name}: the phone number ${PHONE} is missing.`);
}

/* the card and the contact file it saves carry their own number: they must agree with each other */
const vcf = read("devik-patel.vcf"), cardTel = card.match(/tel:([+\d]+)/)[1];
check(card.includes(EMAIL), `card.html: the email ${EMAIL} is missing.`);
check(vcf.includes(cardTel), `devik-patel.vcf: the phone number differs from card.html (${cardTel}).`);
check(vcf.includes(EMAIL), `devik-patel.vcf: the email differs from card.html (${EMAIL}).`);
if (cardTel !== TEL) notes.push(`The website shows ${PHONE}; the card (/card, the contact file, the printed card) shows ${spoken(cardTel)}. Fine if that is on purpose.`);

const files = dir => readdirSync(join(PUB, dir), { withFileTypes: true }).flatMap(e => e.isDirectory() ? files(join(dir, e.name)) : /\.(html|js|txt|vcf)$/.test(e.name) ? [join(dir, e.name)] : []);
for (const f of files("")) {      // no other phone number, and no other address on this domain, may be left anywhere
  const s = read(f).replace(/<wbr>/g, ""), tel = /^(card\.html|devik-patel\.vcf)$/.test(f) ? cardTel : TEL;
  for (const [n] of s.matchAll(/\+1-?\d{3}-?\d{3}-?\d{4}|\(\d{3}\) ?\d{3}-\d{4}|\b\d{3}([-. ])\d{3}\1\d{4}\b|tel:\d+/g)) check(n.replace(/\D/g, "").endsWith(tel.slice(-10)), `${f}: still has the phone number ${n}, not ${spoken(tel)}.`);
  for (const [m] of s.matchAll(/[\w.]+@rivacomputech\.com/g)) check(m === EMAIL, `${f}: still has the address ${m}, not ${EMAIL}.`);
}

/* "4:00 PM – 9:00 PM", "4–9 PM" and "4 PM to 9 PM" are the same hours */
const plain = s => text(s).replace(/:00(?= [AP]M)/g, "").replace(/(\d)[–-](\d+) ([AP]M)/g, "$1 $3 to $2 $3").replace(/([AP]M)\s?[–-]\s?(?=\d)/g, "$1 to ");
const clock = t => { const h = +t.split(":")[0]; return `${h % 12 || 12} ${h < 12 ? "AM" : "PM"}`; };
const [week, end] = business.contactPoint.hoursAvailable.map(h => `${clock(h.opens)} to ${clock(h.closes)}`);
const after = (marker, n = 700) => { const i = home.indexOf(marker); return i < 0 ? "" : home.slice(i, i + n); };
for (const [name, s] of Object.entries({ "index.html (the message form)": after('class="avail"', 900), "index.html (under the phone number)": after('class="hrs"', 200), "index.html (the terminal's answer)": after("else if(HOURS.test(q))", 300),
  "llms.txt": llms, "desktop/index.html": desktop, "os/content.js": content, "card.html": card })) {
  check(plain(s).includes(week), `${name}: weekday hours (${week}) are missing.`);
  check(plain(s).includes(end), `${name}: weekend hours (${end}) are missing.`);
}
const open = home.match(/OPEN=\{wk:\[(\d+),(\d+)\],we:\[(\d+),(\d+)\]\}/).slice(1).map(h => clock(h + ":00"));
check(`${open[0]} to ${open[1]}` === week && `${open[2]} to ${open[3]}` === end, "index.html: the OPEN hours in the script don't match the structured data.");

const slogan = business.slogan;
for (const [name, s] of Object.entries({ "index.html (the headline)": text(home.match(/<h1[\s\S]*?<\/h1>/)[0].replace("<br>", " ")), "desktop/index.html": text(desktop), "llms.txt": llms, "card.html": text(card) })) check(s.replace(/’/g, "'").includes(slogan), `${name}: the slogan is missing.`);
slogan.split(/(?<=\.) /).forEach(s => check(content.includes(s), `os/content.js: the slogan is missing "${s}".`));

const reply = home.match(/usually within ([^.<]+)/)[1];
for (const name of files(""))
  for (const m of read(name).matchAll(/(?:usually within|usually get a reply within|usually replies within) ([^.<"`]+)/g)) check(m[1] === reply, `${name}: says replies come within ${m[1]}, not ${reply}.`);

/* rivaOS keeps its own copy of the home page's texts in os/content.js. Whatever it says must be on the home page, word for word */
const same = s => text(s).replace(/&quot;|[“”]/g, '"').replace(/&#39;|[‘’]/g, "'");
const onHome = same(home) + same([...home.matchAll(/data-(?:short|fix)="([^"]*)"/g)].map(m => m[1]).join(" "));
const copy = content.slice(content.indexOf("export const SERVICES"), content.indexOf("export const OFFBOARD_PS1")).replace(/keys: "[^"]*"/g, "");
for (const [quoted] of copy.matchAll(/"(?:[^"\\]|\\.)*"/g)) {
  const line = same(JSON.parse(quoted));
  check(line.length < 13 || /^#|C:\\/.test(line) || onHome.includes(line), `os/content.js: "${line}" isn't on the home page like that.`);
}
const squash = s => s.replace(/\s+/g, "");
check(squash(onHome).includes(squash(same(content.match(/OFFBOARD_PS1 = `([\s\S]*?)`;/)[1]))), "os/content.js: Offboard-User.ps1 differs from the script on the home page.");
const key = s => (s.match(/6L[\w-]{38}/) || [])[0];
check(key(home) && key(home) === key(read("os/captcha.js")), "os/captcha.js: the reCAPTCHA key differs from index.html.");

/* ── 2. leftovers ── */
for (const f of files("")) for (const [re, what] of [[/holidays?\b/i, "holiday hours"], [/business day/i, "a reply time in business days"], [/[\w.]+@gmail\.com/i, "a Gmail address"]]) {
  const m = read(f).match(re); if (m) problems.push(`${f}: still mentions ${what} ("${m[0]}").`);
}

/* ── 3. links ── */
const resolve = p => [p, p + ".html", join(p, "index.html")].some(f => existsSync(join(PUB, f)) && statSync(join(PUB, f)).isFile());
const ids = s => new Set([...s.matchAll(/\sid="([^"]+)"/g)].map(m => m[1]));
const homeIds = ids(home);
for (const page of ["index.html", "404.html", "card.html", "desktop/index.html"]) {
  const s = read(page).replace(/<script(?![^>]*src)[\s\S]*?<\/script>/g, ""), own = ids(s);
  for (const [, u] of s.matchAll(/(?:href|src|srcset)="([^"]*)"/g)) {
    if (/^(https?:|mailto:|tel:|data:)/.test(u)) continue;
    const [path, hash] = u.split("#");
    check(!path || path === "/" || resolve(path.split("?")[0]), `${page}: ${u} doesn't exist.`);
    if (hash) check((!path ? own : path === "/" ? homeIds : new Set([hash])).has(hash), `${page}: nothing on the page is called #${hash}.`);
  }
  for (const [, u] of s.matchAll(/url\(([^)#"']+)\)/g)) if (!/^(https?:|data:)/.test(u)) check(resolve(u), `${page}: ${u} doesn't exist.`);
  for (const [, u] of s.matchAll(/aria-(?:controls|labelledby|describedby)="([^"]+)"/g)) u.split(" ").forEach(i => check(own.has(i), `${page}: aria refers to a missing #${i}.`));
  const seen = [...s.matchAll(/\sid="([^"]+)"/g)].map(m => m[1]);
  check(new Set(seen).size === seen.length, `${page}: the same id is used twice (${seen.filter((x, i) => seen.indexOf(x) !== i)}).`);
}
const script = home.slice(home.lastIndexOf("<svg"));      // the terminal and taskbar jump to sections by name
for (const [, hash] of script.matchAll(/(?:go\(|link\([^,()]+,|:|,)\s*"#(?![\da-f]{6}")([a-z][\w-]*)"/g)) check(homeIds.has(hash), `index.html (script): nothing on the page is called #${hash}.`);
for (const [, hash] of llms.matchAll(/rivacomputech\.com\/#([\w-]+)/g)) check(homeIds.has(hash), `llms.txt: nothing on the home page is called #${hash}.`);

/* ── 4. first aid ── */
const guides = [...home.matchAll(/class="pick"[^>]*aria-controls="([^"]+)"/g)].map(m => m[1]);
check(guides.length > 0, "First aid: no guides found.");
guides.forEach(g => { check(home.includes(`["${g}",/`), `First aid: ${g} has no rule in the word matcher (WORDS in index.html).`); check(llms.includes("#" + g), `llms.txt: ${g} is missing.`); });

/* ── 5. files used from outside the site ── */
check(existsSync(join(PUB, "email/riva-logo.png")), "email/riva-logo.png is missing: Devik's email signature loads it from the website.");
check(existsSync(join(PUB, "og.png")), "og.png is missing: links shared before the picture became og.jpg still show it.");

/* ── 6. typing mistakes ── */
for (const page of ["index.html", "404.html", "card.html", "desktop/index.html"]) {
  const s = read(page);
  for (const m of s.matchAll(/<script>([\s\S]*?)<\/script>/g)) {
    try { new Script(m[1], { filename: page, lineOffset: s.slice(0, m.index).split("\n").length - 1 }); }
    catch (e) { problems.push(`${page}, line ${e.stack.match(/:(\d+)/)[1]}: the script has a mistake (${e.message}).`); }
  }
}

notes.forEach(n => console.log("Note: " + n));
if (problems.length) {
  const list = [...new Set(problems)];
  console.error(`✗ ${list.length} problem${list.length > 1 ? "s" : ""}:\n` + list.map(p => "  - " + p).join("\n"));
  process.exit(1);
}
console.log(`✓ Contact details, hours, slogan, links and ${guides.length} first-aid guides all agree.`);
