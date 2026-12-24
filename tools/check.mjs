/**
 * npm test: checks that the site's facts and links still agree with each other. No dependencies.
 *
 *  1. The questions on the home page match the structured data word for word.
 *  2. Phone, email and call hours are the same everywhere they appear.
 *  3. Every internal link, image, font and #anchor points at something that exists.
 *  4. Every first-aid guide is wired up: a button, a panel, and a rule in the word matcher.
 *  5. The files that other things depend on are still here.
 */
import { readFileSync, existsSync, statSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { join } from "node:path";

const PUB = join(fileURLToPath(new URL(".", import.meta.url)), "..", "public");
const read = f => readFileSync(join(PUB, f), "utf8");
const problems = [];
const check = (ok, msg) => { if (!ok) problems.push(msg); };
const text = s => s.replace(/<[^>]+>/g, "").replace(/&nbsp;/g, " ").replace(/&amp;/g, "&").replace(/&gt;/g, ">").replace(/&lt;/g, "<").replace(/\s+/g, " ").trim();

const home = read("index.html"), llms = read("llms.txt"), desktop = read("desktop/index.html"), card = read("card.html"),
  core = read("os/core.js"), content = read("os/content.js");

/* 1. questions */
const ld = JSON.parse(home.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)[1]);
const node = type => ld["@graph"].find(n => n["@type"] === type);
const inData = node("FAQPage").mainEntity.map(q => [q.name, q.acceptedAnswer.text]);
const onPage = [...home.matchAll(/<summary><h4>(.*?)<\/h4>.*?<\/summary><p>(.*?)<\/p>/g)].map(m => [text(m[1]), text(m[2])]);
check(onPage.length > 0 && onPage.length === inData.length, `Questions: ${onPage.length} on the page, ${inData.length} in the structured data.`);
onPage.forEach(([q, a], i) => {
  const [dq, da] = inData[i] || [];
  check(q === dq, `Question ${i + 1} differs.\n    page: ${q}\n    data: ${dq}`);
  check(a === da, `Answer to "${q}" differs.\n    page: ${a}\n    data: ${da}`);
});

/* 2. facts */
const business = node("ProfessionalService"), EMAIL = business.email, TEL = business.telephone.replace(/-/g, "");
const digits = TEL.slice(2), PHONE = `(${digits.slice(0, 3)}) ${digits.slice(3, 6)}-${digits.slice(6)}`;
for (const [name, s] of Object.entries({ "index.html": home, "llms.txt": llms, "desktop/index.html": desktop, "os/core.js": core })) {
  check(s.includes(EMAIL), `${name}: the email ${EMAIL} is missing.`);
  check(s.includes(PHONE), `${name}: the phone number ${PHONE} is missing.`);
  for (const m of s.matchAll(/tel:([+\d]+)/g)) check(m[1] === TEL, `${name}: a phone link goes to ${m[1]}, not ${TEL}.`);
  for (const m of s.matchAll(/[\w.]+@(?:rivacomputech|gmail)\.com/g)) check(m[0] === EMAIL, `${name}: mentions ${m[0]}, not ${EMAIL}.`);
}
check(card.includes(EMAIL), `card.html: the email ${EMAIL} is missing.`);
const vcf = read("devik-patel.vcf"), cardTel = card.match(/tel:([+\d]+)/)[1];
check(vcf.includes(cardTel), `devik-patel.vcf: the phone number differs from card.html (${cardTel}).`);
check(vcf.includes(EMAIL), `devik-patel.vcf: the email differs from card.html (${EMAIL}).`);

/* "4:00 PM – 9:00 PM" and "4 PM to 9 PM" are the same hours */
const plain = s => s.replace(/:00(?= [AP]M)/g, "").replace(/([AP]M) [–-] (?=\d)/g, "$1 to ");
const clock = t => { const h = +t.split(":")[0]; return `${h % 12 || 12} ${h < 12 ? "AM" : "PM"}`; };
const [week, end] = business.contactPoint.hoursAvailable.map(h => `${clock(h.opens)} to ${clock(h.closes)}`);
const after = (marker, n = 700) => { const i = home.indexOf(marker); return i < 0 ? "" : home.slice(i, i + n); };
for (const [name, s] of Object.entries({ "index.html (Contact section)": after('class="v hrs"'), "index.html (the form's call times)": after('class="avail"'), "index.html (terminal)": after('function plainEnglish', 1600), "llms.txt": llms, "desktop/index.html": desktop, "card.html": card, "the answer to “When can I call?”": (onPage.find(q => /When can I call/.test(q[0])) || [])[1] || "" })) {
  check(plain(s).includes(week), `${name}: weekday hours (${week}) are missing.`);
  check(plain(s).includes(end), `${name}: weekend hours (${end}) are missing.`);
}
const open = home.match(/OPEN=\{wk:\[(\d+),(\d+)\],we:\[(\d+),(\d+)\]\}/).slice(1).map(h => clock(h + ":00"));
check(`${open[0]} to ${open[1]}` === week && `${open[2]} to ${open[3]}` === end, `index.html: the OPEN hours in the script don't match the structured data.`);
const slogan = business.slogan;
for (const [name, s] of Object.entries({ "index.html": text(home), "desktop/index.html": text(desktop) })) check(s.replace(/’/g, "'").includes(slogan), `${name}: the slogan is missing.`);
slogan.split(/(?<=\.) /).forEach(s => check(content.includes(s), `os/content.js: the slogan is missing "${s}".`));

/* 3. links */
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
  for (const [, u] of s.matchAll(/url\((\/[^)]+)\)/g)) check(resolve(u), `${page}: ${u} doesn't exist.`);
  for (const [, u] of s.matchAll(/aria-(?:controls|labelledby|describedby)="([^"]+)"/g)) u.split(" ").forEach(i => check(own.has(i), `${page}: aria refers to a missing #${i}.`));
  const seen = [...s.matchAll(/\sid="([^"]+)"/g)].map(m => m[1]);
  check(new Set(seen).size === seen.length, `${page}: the same id is used twice (${seen.filter((x, i) => seen.indexOf(x) !== i)}).`);
}
const script = home.slice(home.lastIndexOf("<svg"));      // the terminal and taskbar jump to sections by name
for (const [, hash] of script.matchAll(/(?:go\(|link\([^,()]+,|:|,)\s*"#(?![\da-f]{6}")([a-z][\w-]*)"/g)) check(homeIds.has(hash), `index.html (script): nothing on the page is called #${hash}.`);
for (const [, hash] of llms.matchAll(/rivacomputech\.com\/#([\w-]+)/g)) check(homeIds.has(hash), `llms.txt: nothing on the home page is called #${hash}.`);

/* 4. first aid */
const guides = [...home.matchAll(/class="pick"[^>]*aria-controls="([^"]+)"/g)].map(m => m[1]);
check(guides.length > 0, "First aid: no guides found.");
guides.forEach(g => { check(home.includes(`["${g}",/`), `First aid: ${g} has no rule in the word matcher.`); check(llms.includes("#" + g), `llms.txt: ${g} is missing.`); });

/* 5. files used from outside the site */
check(existsSync(join(PUB, "email/riva-logo.png")), "email/riva-logo.png is missing: Devik's email signature loads it from the website.");
const reply = home.match(/usually within ([^.<]+)/)[1];
for (const [name, s] of Object.entries({ "index.html": home, "llms.txt": llms, "os/apps/mail.js": read("os/apps/mail.js") }))
  for (const m of s.matchAll(/(?:usually within|usually get a reply within|usually replies within) ([^.<]+)/g)) check(m[1] === reply, `${name}: says replies come within ${m[1]}, not ${reply}.`);

if (problems.length) {
  console.error(`✗ ${problems.length} problem${problems.length > 1 ? "s" : ""}:\n` + problems.map(p => "  - " + p).join("\n"));
  process.exit(1);
}
console.log(`✓ ${onPage.length} questions, ${guides.length} first-aid guides, contact details, hours and links all agree.`);
