/* The site editor: change the words on the home page, and Devik's photo, without touching code.
   Open https://rivacomputech.com/?admin (see "Editing without code" in README.md).

   Based on the editor in Devik's own copy of the site. Visitors never load this file. Nothing here is secret: what lets someone publish is a GitHub access token, which only the owner has.

   · Click any text to change it, or the photo to replace it.
   · "Publish" saves everything as one commit, so the site goes from the old version to the new one in one step.
   · Only the words that changed are touched. The rest of the file stays exactly as it was.
   · Questions and answers also live in the page's structured data, for search engines. Both are updated together.
   · The phone number, email and call hours can't be edited here, because they appear in several files. */
(() => {
"use strict";
if (window.rivaAdmin) return; window.rivaAdmin = true;

const d = document, root = d.documentElement;
const $ = (s, c = d) => c.querySelector(s), $$ = (s, c = d) => [...c.querySelectorAll(s)];
const plain = s => s.replace(/\s+/g, " ").trim();
const attr = s => s.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;");

/* what can be edited, in the order it appears on the page */
const EDIT = [".hero-copy > .kicker", "h1 > span", ".lede", ".hero-for", ".kicker .plain", "h2", ".sec-head > p:not(.kicker)", ".svc h3", ".svc > p", ".ticks li",
  ".engage h3", ".engage p", ".cmp-c > span", ".perks b", ".perks div > span", ".auto-note", ".first li", ".dont p", ".then p", ".hc-txt b", ".hc-txt small",
  ".profile-id p", ".about-copy > p:not(.kicker)", ".faq > h3", ".faq h4", ".faq details p", ".steps b", ".steps span", ".m-priv", ".m-sent p"]
  .map(s => "main " + s).concat("footer .foot-grid p", ".legal > span:last-child").join(",");
const list = doc => $$(EDIT, doc);
const isFact = el => /\b\d{1,2} [AP]M\b|\(\d{3}\) \d{3}-\d{4}|@/.test(el.textContent);
const FACT = "The phone number, email and call hours appear in several files, so they are changed in the code (see README.md).";
const PHOTO = [["devik.jpg", 800, "image/jpeg", .86], ["devik-640.webp", 640, "image/webp", .8], ["devik-160.webp", 160, "image/webp", .82]];

const S = { src: "", gh: null, path: "public/index.html", live: [], was: [], dirty: new Set(), photo: null, settings: {}, busy: false };

/* ───────── look ───────── */
d.head.append(Object.assign(d.createElement("style"), { textContent: `
html.editing body{padding-top:3.4rem}
html.editing .m-captcha,html.editing .taskbar{display:none}
html.editing .faq-head{top:5rem}
.ed-bar{position:fixed;z-index:400;left:0;right:0;top:0;display:flex;align-items:center;gap:.6rem;height:3.4rem;padding:0 1rem;overflow-x:auto;background:#fff;color:#0b1b30;border-bottom:.06rem solid #cfd9e4;box-shadow:0 .3rem 1.2rem rgba(11,27,48,.25);font-size:.88rem}
.ed-bar>*{flex:none}.ed-bar p{margin:0 auto 0 0;font-weight:600}.ed-bar p span{font-weight:400;color:#56657a}
.ed-bar button,.ed-box button{min-height:2.3rem;padding:0 .95rem;border:.06rem solid #8494a6;border-radius:.5rem;background:#fff;color:#0b1b30;font:inherit;font-size:.88rem;font-weight:600;cursor:pointer}
.ed-bar button.go,.ed-box button.go{background:#0067c0;border-color:#0067c0;color:#fff}
.ed-bar button:disabled,.ed-box button:disabled{opacity:.5;cursor:default}
html.editing .rv{opacity:1;transform:none}
.ed-can{outline:.06rem dashed transparent;outline-offset:.25rem;border-radius:.2rem;cursor:text;transition:outline-color .15s}
.ed-can:hover,.ed-photo:hover{outline-color:#3d9bf0}
.ed-can.changed{outline-color:#e08a00}
.ed-can:focus{outline:.14rem solid #3d9bf0;background:rgba(61,155,240,.12)}
.ed-photo.changed{outline-color:#e08a00}
.ed-photo{outline:.14rem dashed transparent;outline-offset:.25rem;cursor:pointer}
.ed-box{width:min(30rem,calc(100vw - 2rem));max-height:calc(100vh - 2rem);padding:1.6rem;border:0;border-radius:1rem;background:#fff;color:#26323f;box-shadow:0 2rem 5rem rgba(0,0,0,.5)}
.ed-box::backdrop{background:rgba(6,15,29,.65)}
.ed-box h2{font-size:1.35rem;color:#0b1b30}.ed-box p{margin:.6rem 0 0;font-size:.92rem}.ed-box a{color:#005bab}
.ed-box label{display:block;margin:.9rem 0 0;font-size:.88rem;font-weight:600;color:#0b1b30}.ed-box small{font-weight:400;color:#56657a}
.ed-box input,.ed-box textarea{display:block;width:100%;margin-top:.25rem;padding:.55rem .7rem;border:.06rem solid #7b8b9d;border-radius:.5rem;background:#fff;color:#0b1b30;font:inherit}
.ed-box .bad{color:#a4161a;font-weight:600}.ed-box .bad:empty{display:none}
.ed-acts{display:flex;flex-wrap:wrap;justify-content:flex-end;gap:.6rem;margin-top:1.3rem}
.ed-say{position:fixed;z-index:401;right:1rem;top:4.2rem;max-width:22rem;margin:0;padding:.85rem 1.1rem;border-radius:.7rem;background:#0b1b30;color:#fff;font-size:.9rem;box-shadow:0 1rem 3rem rgba(0,0,0,.4)}` }));

let sayT;
function say(text) {
  let el = $(".ed-say");
  if (!el) d.body.append(el = Object.assign(d.createElement("p"), { className: "ed-say" })), el.setAttribute("role", "status");
  el.textContent = text; el.hidden = false; clearTimeout(sayT); sayT = setTimeout(() => el.hidden = true, 7000);
}
function box(html) {
  const b = Object.assign(d.createElement("dialog"), { className: "ed-box", innerHTML: html });
  b.addEventListener("close", () => b.remove()); d.body.append(b); b.showModal(); return b;
}

/* ───────── GitHub ───────── */
async function gh(method, path, body) {
  let r, j = null;
  try {
    r = await fetch(`https://api.github.com/repos/${S.gh.repo}/${path}`, { method, cache: "no-store", body: body && JSON.stringify(body),
      headers: { accept: "application/vnd.github+json", authorization: "Bearer " + S.gh.token } });
  } catch { throw new Error("Couldn't reach GitHub. Please check your connection."); }
  try { j = await r.json(); } catch {}
  if (r.ok) return j;
  throw new Error({ 401: "GitHub didn't accept the token. It may be mistyped or expired.", 403: "This token isn't allowed to change that repository. It needs Contents: Read and write.",
    404: "GitHub can't find that repository, branch or file with this token.", 409: "The site changed on GitHub at the same moment. Please try again.", 422: "The site changed on GitHub at the same moment. Please try again." }[r.status] || `GitHub said: ${j?.message || r.status}`);
}
const url = p => p.split("/").map(encodeURIComponent).join("/");
const head = async () => (await gh("GET", "git/ref/heads/" + url(S.gh.branch))).object.sha;
async function readPage(sha) {
  const f = await gh("GET", `contents/${url(S.path)}?ref=${sha}`);
  return new TextDecoder().decode(Uint8Array.from(atob(f.content.replace(/\s/g, "")), c => c.charCodeAt(0)));
}
/** One commit for everything: files are {path, text} or {path, base64}. */
async function commit(parent, files, message) {
  const tree = [];
  for (const f of files) tree.push({ path: f.path, mode: "100644", type: "blob",
    ...(f.text != null ? { content: f.text } : { sha: (await gh("POST", "git/blobs", { content: f.base64, encoding: "base64" })).sha }) });
  const base = (await gh("GET", "git/commits/" + parent)).tree.sha;
  const t = await gh("POST", "git/trees", { base_tree: base, tree });
  const c = await gh("POST", "git/commits", { message, tree: t.sha, parents: [parent] });
  await gh("PATCH", "git/refs/heads/" + url(S.gh.branch), { sha: c.sha, force: false });
}

/* ───────── from the edited page back to index.html ───────── */
const once = (s, needle) => { const i = s.indexOf(needle); return i >= 0 && s.indexOf(needle, i + 1) < 0; };
const inTag = (el, html) => `>${html}</${el.localName}>`;
function clean(el) {
  const c = el.cloneNode(true);
  $$("[contenteditable]", c).forEach(x => x.removeAttribute("contenteditable"));
  $$("span[style],font,div", c).forEach(x => x.replaceWith(...x.childNodes));      // anything the browser added while typing
  return c.innerHTML.replace(/(&nbsp;|\s)+$/, "").replace(/ &nbsp;|&nbsp; /g, " ");
}
/** `src` with the edits applied. Throws, and changes nothing, if a changed passage isn't there word for word. */
function build(src) {
  const data = [];
  let out = src;
  for (const i of S.dirty) {
    const el = S.live[i], old = S.was[i], now = clean(el);
    if (!plain(el.textContent)) throw new Error("One of the texts is empty. Please type something, or press Discard.");
    if (!once(out, inTag(el, old))) throw new Error("The site has changed since you opened this page. Copy anything you want to keep, then reload and try again.");
    out = out.replace(inTag(el, old), () => inTag(el, now));
    if (el.matches(".faq h4, .faq details p:first-of-type")) data.push([old, now]);
  }
  const words = html => plain(new DOMParser().parseFromString(html, "text/html").body.textContent);
  const json = s => JSON.stringify(s).replace(/</g, "\\u003c");
  for (const [old, now] of data) {
    const a = json(words(old)), b = json(words(now));
    if (!once(out, a)) throw new Error("That question isn't in the page's structured data word for word, so it can't be edited here.");
    out = out.replace(a, () => b);
  }
  const { title, about } = S.settings;
  if (title) out = out.replace(/<title>[^<]*<\/title>/, () => `<title>${attr(title)}</title>`);
  if (about) out = out.replace(/<meta name="description" content="[^"]*"/, () => `<meta name="description" content="${attr(about)}"`);
  return out;
}

/* ───────── the photo: cropped square and saved in the three sizes the site uses ───────── */
async function setPhoto(file) {
  try {
    const img = await createImageBitmap(file), side = Math.min(img.width, img.height), out = [];
    for (const [name, size, type, quality] of PHOTO) {
      const c = Object.assign(d.createElement("canvas"), { width: size, height: size }), g = c.getContext("2d");
      g.fillStyle = "#fff"; g.fillRect(0, 0, size, size); g.imageSmoothingQuality = "high";
      g.drawImage(img, (img.width - side) / 2, (img.height - side) / 2, side, side, 0, 0, size, size);
      const data = c.toDataURL(type, quality);
      if (!data.startsWith("data:" + type)) return say("This browser can't save the photo in the format the site uses. Please use Chrome, Edge or Firefox.");
      out.push({ name, data });
    }
    S.photo = out;
    $$(".avatar img").forEach(i => { i.src = out[1].data; });
    $(".avatar.lg").classList.add("changed"); count(); say("Photo replaced. It will change here, on the business card page and in rivaOS.");
  } catch { say("That file couldn't be read as a picture. Please choose a JPG, PNG or WebP."); }
}

/* ───────── the bar ───────── */
let bar;
const changes = () => S.dirty.size + (S.photo ? 1 : 0) + Object.keys(S.settings).length;
function count() {
  const n = changes();
  $("p", bar).lastChild.textContent = n ? ` ${n} change${n > 1 ? "s" : ""} not ${S.gh ? "published" : "downloaded"} yet` : " Click any text, or the photo";
  $(".go", bar).disabled = $("[data-do=undo]", bar).disabled = !n || S.busy;
}
function start(src) {
  const doc = new DOMParser().parseFromString(src, "text/html"), there = list(doc), here = list(d);
  if (there.length !== here.length) throw new Error("That file isn't this page. Check the file name. If you published a moment ago, wait a minute and reload.");
  S.src = src; S.live = here; S.was = there.map(el => el.innerHTML);
  root.classList.add("editing"); root.classList.remove("js");              // without "js" every first-aid guide is open
  $$(".faq details").forEach(x => x.open = true);
  here.forEach((el, i) => {
    if (isFact(el) || !once(src, inTag(el, S.was[i]))) return;
    el.classList.add("ed-can"); el.contentEditable = "true"; el.dataset.ed = i;
    $$("a", el).forEach(a => a.contentEditable = "false");                 // the link keeps its words and its address
  });
  $(".avatar.lg").classList.add("ed-photo");
  bar = Object.assign(d.createElement("div"), { className: "ed-bar", innerHTML: `<p>Editing<span></span></p>
    <button type="button" data-do="settings">Title and description</button><button type="button" data-do="undo">Discard</button>
    <button type="button" class="go" data-do="save">${S.gh ? "Publish" : "Download"}</button><button type="button" data-do="out">Close</button>` });
  bar.setAttribute("role", "toolbar"); bar.setAttribute("aria-label", "Site editor");
  bar.addEventListener("click", e => ({ settings, undo, save, out })[e.target.dataset?.do]?.());
  d.body.append(bar); count();
}
function leave(to) { S.dirty.clear(); S.photo = null; S.settings = {}; location.href = to; }
function undo() { if (confirm("Discard everything you haven't published?")) leave(location.href); }
function out() { if (!changes() || confirm("Close without saving your changes?")) { sessionStorage.removeItem("riva-admin"); leave("/"); } }
function settings() {
  const t = d.title, m = $("meta[name=description]").content;
  const b = box(`<h2>Title and description</h2><p>What Google shows for the page. Around 60 letters for the title and 155 for the description fit without being cut off.</p>
    <form><label>Title<input name="title" required></label><label>Description<textarea name="about" rows="4" required></textarea></label>
    <div class="ed-acts"><button type="button">Cancel</button><button class="go">Use these</button></div></form>`), f = $("form", b);
  f.elements.title.value = S.settings.title || t; f.elements.about.value = S.settings.about || m;
  $("button[type=button]", b).onclick = () => b.close();
  f.onsubmit = e => {
    e.preventDefault(); const v = { title: plain(f.elements.title.value), about: plain(f.elements.about.value) };
    S.settings = {}; if (v.title && v.title !== t) S.settings.title = v.title; if (v.about && v.about !== m) S.settings.about = v.about;
    count(); b.close();
  };
}
async function save() {
  if (S.busy || !changes()) return;
  d.activeElement?.blur(); S.busy = true; count(); const go = $(".go", bar), label = go.textContent; go.textContent = "Working…";
  try {
    if (S.gh) {
      const sha = await head(), html = build(await readPage(sha)), dir = S.path.replace(/[^/]*$/, "");
      await commit(sha, [{ path: S.path, text: html }, ...(S.photo || []).map(p => ({ path: dir + p.name, base64: p.data.split(",")[1] }))], "Edit the home page (site editor)");
      done(html); say("Published. The live site usually updates in a minute or two.");
    } else {
      const html = build(S.src), files = [["index.html", "data:text/html;charset=utf-8," + encodeURIComponent(html)], ...(S.photo || []).map(p => [p.name, p.data])];
      for (const [name, href] of files) { Object.assign(d.createElement("a"), { download: name, href }).click(); await new Promise(r => setTimeout(r, 400)); }
      done(html); say(files.length > 1 ? "Downloaded index.html and three sizes of the photo. They all go in the public folder." : "Downloaded index.html. It goes in the public folder.");
    }
  } catch (e) { say(e.message); }
  S.busy = false; go.textContent = label; count();
}
function done(html) {
  for (const i of S.dirty) S.was[i] = clean(S.live[i]);
  if (S.settings.title) d.title = S.settings.title;
  if (S.settings.about) $("meta[name=description]").content = S.settings.about;
  S.src = html; S.dirty.clear(); S.photo = null; S.settings = {};
  $$(".changed").forEach(x => x.classList.remove("changed"));
}

/* ───────── typing and clicking ───────── */
const field = e => e.target.closest?.("[data-ed]");
d.addEventListener("input", e => {
  const el = field(e); if (!el) return;
  const i = +el.dataset.ed, same = clean(el) === S.was[i];
  same ? S.dirty.delete(i) : S.dirty.add(i); el.classList.toggle("changed", !same); count();
});
d.addEventListener("keydown", e => {
  const el = field(e); if (!el) return;
  if (e.key === "Enter" || e.key === "Escape") { e.preventDefault(); el.blur(); }
  // inside a question, the browser would use the space bar to open and close the answer
  else if (e.key === " " && el.closest("summary")) { e.preventDefault(); d.execCommand("insertText", false, " "); }
  // plain text only: bold and italic would be lost in the design
  else if ((e.ctrlKey || e.metaKey) && /^[biu]$/i.test(e.key)) e.preventDefault();
});
d.addEventListener("paste", e => { if (field(e)) { e.preventDefault(); d.execCommand("insertText", false, plain(e.clipboardData.getData("text/plain"))); } });
d.addEventListener("drop", e => { if (field(e)) e.preventDefault(); });
const picker = Object.assign(d.createElement("input"), { type: "file", accept: "image/*" });
picker.addEventListener("change", () => { if (picker.files[0]) setPhoto(picker.files[0]); picker.value = ""; });
addEventListener("click", e => {
  if (!bar || !e.target.closest?.("main, footer")) return;
  if (e.target.closest(".avatar.lg, .avatar.sm")) picker.click();
  else if (!field(e) && [...S.live].some(el => el.contains(e.target) && isFact(el)) || e.target.closest(".hrs, .avail, a[href^='tel:'], a[href^='mailto:']")) say(FACT);
  if (e.target.closest("a, button, label, summary")) { e.preventDefault(); e.stopPropagation(); }
}, true);
addEventListener("beforeunload", e => { if (changes()) e.preventDefault(); });

/* ───────── signing in ───────── */
async function signIn(gh) { S.gh = gh; S.path = gh.path; start(await readPage(await head())); sessionStorage.setItem("riva-admin", JSON.stringify(gh)); }
function login(problem = "") {
  let last = {}; try { last = JSON.parse(localStorage.getItem("riva-admin-repo")) || {}; } catch {}
  const b = box(`<h2>Edit this page</h2><p>Sign in with a GitHub access token to publish changes. Or edit without one, and download the changed file.</p>
    <form><label>Repository <small>owner/name</small><input name="repo" autocomplete="username" spellcheck="false" required></label>
    <label>Branch<input name="branch" autocomplete="off" spellcheck="false" required></label><label>File<input name="path" autocomplete="off" spellcheck="false" required></label>
    <label>Access token <small>forgotten when you close this tab</small><input name="token" type="password" autocomplete="current-password" required></label>
    <p class="bad" role="alert"></p><div class="ed-acts"><button type="button" data-a="no">Cancel</button><button type="button" data-a="dl">Edit and download</button><button class="go">Sign in</button></div></form>`);
  const f = $("form", b), bad = $(".bad", b), v = f.elements;
  v.repo.value = last.repo || ""; v.branch.value = last.branch || "main"; v.path.value = last.path || S.path; bad.textContent = problem;
  $("[data-a=no]", b).onclick = () => { b.close(); history.replaceState(null, "", "/"); };
  $("[data-a=dl]", b).onclick = async () => {
    try { S.gh = null; start(await (await fetch("/", { cache: "no-store" })).text()); b.close(); } catch (e) { bad.textContent = e.message; }
  };
  f.onsubmit = async e => {
    e.preventDefault(); bad.textContent = "";
    const repo = v.repo.value.trim().replace(/^https?:\/\/github\.com\//i, "").replace(/(\.git)?\/*$/, "");
    if (!/^[\w.-]+\/[\w.-]+$/.test(repo)) { bad.textContent = "The repository looks like owner/name."; return; }
    const go = $(".go", b); go.disabled = true;
    try {
      const at = { repo, branch: v.branch.value.trim(), path: v.path.value.trim().replace(/^\/+/, "") };
      await signIn({ ...at, token: v.token.value.trim() });
      localStorage.setItem("riva-admin-repo", JSON.stringify(at)); b.close();
    } catch (x) { bad.textContent = x.message; go.disabled = false; }
  };
}
let saved = null; try { saved = JSON.parse(sessionStorage.getItem("riva-admin")); } catch {}
saved ? signIn(saved).catch(e => login(e.message)) : login();
})();
