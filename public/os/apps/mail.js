/* Contact: a mail-compose window. Its fields are named like the home page's form, so both send Devik the same email.
   Delivery order: Formspree (primary) → the Cloudflare Worker's /api/contact (if email is configured there)
   → the visitor's own email app (mailto:), so a message can always get through. */
import { h, $, $$, esc, root, glyph, injectCSS, os, api, EMAIL, PHONE, PHONE_TEL, FORMSPREE, copyText, track, sound } from "../core.js";
import * as fs from "../fs.js";
import { STEPS, HOURS } from "../content.js";
import { mount as mountCaptcha } from "../captcha.js";
import "./common.js";

injectCSS("mail", `
.ml{display:flex;flex:1;min-height:0}
.ml-side{width:330px;flex:none;overflow:auto;padding:26px 24px;border-right:1px solid var(--divider);background:var(--layer)}
.ml-side .ph{font-size:24px}
.ml-side .lede{font-size:14px;margin-bottom:18px}
.ml-steps{list-style:none;margin:0 0 18px;padding:0;counter-reset:s;display:flex;flex-direction:column;gap:10px}
.ml-steps li{counter-increment:s;display:flex;gap:12px;font-size:13px;line-height:1.4}
.ml-steps li::before{content:counter(s);flex:none;width:24px;height:24px;border-radius:50%;display:grid;place-items:center;background:var(--accent-soft);color:var(--accent-ink);font-weight:700;font-size:12px}
.ml-steps b{display:block}
.ml-steps span{color:var(--text-2)}
.direct{display:flex;flex-direction:column;gap:4px}
.direct .row{min-height:56px;padding:10px 12px;gap:12px}
.direct .row .i{color:var(--accent-ink)}
.direct a{color:var(--text);text-decoration:none;font-size:14px}
.direct a:hover{text-decoration:underline}
.ml-main{flex:1;min-width:0;display:flex;flex-direction:column;background:var(--layer-2)}
.ml-form{flex:1;display:flex;flex-direction:column;min-height:0;overflow:auto}
.m-row{display:flex;align-items:center;gap:12px;padding:8px 22px;border-bottom:1px solid var(--divider);min-height:48px}
.m-lbl{width:62px;flex:none;color:var(--text-2);font-size:13px}
.m-to{display:flex;align-items:center;gap:8px;padding:3px 10px 3px 3px;border-radius:999px;background:var(--accent-soft);font-size:13px}
.m-to em{font-style:normal;color:var(--text-2)}
.m-row .field{border-color:transparent;background:transparent;border-bottom:1px solid transparent}
.m-row .field:hover{background:var(--subtle-hover)}
.m-row .field:focus{background:var(--field-focus);border-bottom:2px solid var(--accent)}
.m-from{gap:8px}
.m-chips{display:flex;flex-wrap:wrap;gap:6px;padding:12px 22px;border-bottom:1px solid var(--divider)}
.chip{border:1px solid var(--stroke-2);background:var(--ctl);border-radius:999px;padding:4px 12px;font-size:12.5px;color:var(--text)}
.chip:hover{background:var(--ctl-hover)}
.chip[aria-pressed=true]{background:var(--accent);color:var(--on-accent);border-color:transparent}
.m-msg{flex:1;display:flex;padding:14px 22px;min-height:100px}
.m-msg textarea{flex:1;resize:none;border:0;background:transparent;font-size:14.5px;line-height:1.6}
.m-msg textarea:focus{border:0;padding-bottom:8px;background:transparent}
.m-robot{padding:0 22px 12px;min-height:90px}
.m-foot{display:flex;align-items:center;justify-content:space-between;gap:12px;padding:12px 22px;border-top:1px solid var(--divider);background:var(--mica);flex-wrap:wrap}
.m-status{font-size:13px;color:var(--text-2)}
.m-status.bad{color:var(--bad)}
.m-status.ok{color:var(--ok)}
.m-status.by-mail{flex:1 1 300px;line-height:1.5;color:var(--text)}
.m-status .btn{margin:6px 0 0;display:flex}
.m-status a,.m-sent span{white-space:nowrap}
.m-foot > .btn{margin-left:auto}
/* the window is often lower than the form: keep Send, and "Copy message" after a failed send, in view */
:root:not(.compact) .m-foot{position:sticky;bottom:0;z-index:1}
:root:not(.compact) :is(.ml,.ml-form){scroll-padding-bottom:130px}
.hp{position:absolute;left:-9999px;width:1px;height:1px;opacity:0}
.m-sent{flex:1;display:grid;place-items:center;align-content:center;gap:12px;text-align:center;padding:30px}
.m-sent .tick{width:64px;height:64px;border-radius:50%;background:var(--ok);color:#fff;display:grid;place-items:center;animation:pop .4s var(--ease)}
.m-sent .tick .i{width:32px;height:32px;stroke-width:2.4}
@keyframes pop{from{transform:scale(.5);opacity:0}}
.m-sent p{color:var(--text-2);max-width:42ch;margin:0}
.field.invalid{border-bottom-color:var(--bad)!important}
@media (max-width:820px){.ml{flex-direction:column;overflow:auto}.ml-main{order:-1}.ml-side{width:auto;border-right:0;border-top:1px solid var(--divider);overflow:visible}.ml-form{overflow:visible}}
:root.compact .ml{flex-direction:column;overflow:auto}     /* not column-reverse: that starts scrolled to the bottom, past the form */
:root.compact .ml-main{order:-1}
:root.compact .ml-side{width:auto;border-right:0;border-top:1px solid var(--divider);overflow:visible}
:root.compact .ml-form{overflow:visible}
:root.compact .m-from{flex-wrap:wrap}
:root.compact .m-row{padding:6px 14px;min-height:44px}
:root.compact .m-lbl{width:52px}
:root.compact .m-chips{padding:10px 14px}
:root.compact .m-msg{padding:10px 14px;min-height:160px}
:root.compact .m-foot{padding:10px 14px}
:root.compact .m-robot{padding:0 14px 10px}
:root.compact .ml-side{padding:20px 16px}
:root.compact .m-to{font-size:12.5px}
:root.compact .m-to em{display:block}
@media (max-width:340px){:root.compact .m-to em{font-size:11px}}
`);

export const winOpts = { w: 940, h: 680, minW: 360, minH: 360 };
const CHIPS = ["Migration", "Microsoft 365 setup", "Backup & recovery", "Security", "Infrastructure", "Automation"];
const isEmail = v => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v);

export default function mail(win, args) {
  const wrap = h("div", { class: "ml" });
  wrap.innerHTML = `
  <aside class="ml-side">
    <p class="kicker"><b>PS&gt;</b> Send-MailMessage</p>
    <h2 class="ph">Let's scope your project.</h2>
    <p class="lede">Got a project in mind, or something that just won't stay fixed? Tell me a little about it and you'll get a straight answer from me — usually within a few hours.</p>
    <ol class="ml-steps">${STEPS.map(([b, s]) => `<li><div><b>${esc(b)}</b><span>${esc(s)}</span></div></li>`).join("")}</ol>
    <div class="direct">
      <div class="row">${glyph("mail")}<span class="row-t"><small>Email</small><a href="mailto:${EMAIL}">${EMAIL.replace("@", "@<wbr>")}</a></span><button class="ibtn" type="button" data-copy="${EMAIL}" aria-label="Copy email" data-tip="Copy">${glyph("copy")}</button></div>
      <div class="row">${glyph("phone")}<span class="row-t"><small>Phone</small><a href="tel:${PHONE_TEL}">${PHONE}</a></span><button class="ibtn" type="button" data-copy="${PHONE}" aria-label="Copy phone number" data-tip="Copy">${glyph("copy")}</button></div>
      <div class="row">${glyph("clock")}<span class="row-t"><small>Hours</small><b>${esc(HOURS)}</b><small>Another time? Just ask.</small></span></div>
    </div>
  </aside>
  <div class="ml-main">
    <form class="ml-form" novalidate>
      <input type="text" name="_gotcha" class="hp" tabindex="-1" autocomplete="off" aria-hidden="true">
      <div class="m-row"><span class="m-lbl">To</span><span class="m-to"><img class="avatar xs" src="/devik-160.webp" alt="" width="22" height="22"><span>Devik Patel <em>&lt;${EMAIL}&gt;</em></span></span></div>
      <div class="m-row m-from"><label class="m-lbl" for="m-name-${win.id}">From</label>
        <input class="field" id="m-name-${win.id}" name="name" placeholder="Your name" autocomplete="name" required>
        <input class="field" name="email" type="email" placeholder="you@company.com" autocomplete="email" aria-label="Your email" required></div>
      <div class="m-row"><label class="m-lbl" for="m-tel-${win.id}">Phone</label><input class="field" id="m-tel-${win.id}" name="phone" type="tel" placeholder="So I can call you, optional" autocomplete="tel"></div>
      <div class="m-row"><label class="m-lbl" for="m-sub-${win.id}">Subject</label><input class="field" id="m-sub-${win.id}" name="enquiry_subject" placeholder="Migration, backups, security…"></div>
      <div class="m-row"><label class="m-lbl" for="m-when-${win.id}">When</label><input class="field" id="m-when-${win.id}" name="preferred_time" autocomplete="off" placeholder="Best day and time, optional"></div>
      <div class="m-chips" role="group" aria-label="Quick subjects">${CHIPS.map(c => `<button class="chip" type="button" aria-pressed="false">${esc(c)}</button>`).join("")}</div>
      <div class="m-msg"><textarea class="field" name="message" required aria-label="Message" placeholder="What are you running, and what's giving you trouble?"></textarea></div>
      <div class="m-robot" hidden></div>
      <div class="m-foot"><span class="m-status" role="status" aria-live="polite"></span><button class="btn accent lg" type="submit">${glyph("send")}<span>Send</span></button></div>
    </form>
    <div class="m-sent" hidden><div class="tick">${glyph("check")}</div><h3 tabindex="-1">Message sent</h3><p>Thanks — I'll get back to you as soon as I can, usually within a few hours.</p><p>Look for an email from <span>${EMAIL}</span>.</p><p style="font-size:12.5px">A copy is in Documents › Sent.</p><button class="btn" type="button" id="m-again">Write another</button></div>
  </div>`;
  win.body.append(wrap);
  const form = $("form", wrap), F = n => form.elements[n], status = $(".m-status", wrap), sendB = $("[type=submit]", form);
  const set = (t, cls = "") => { status.textContent = t; status.className = "m-status " + cls; };
  // The "I'm not a robot" box is only fetched once someone starts on the form.
  let robot = null, robotLoad = null;
  const getRobot = () => robotLoad ||= mountCaptcha($(".m-robot", wrap), () => root.getAttribute("data-theme") === "dark").then(x => { robot = x; });
  form.addEventListener("input", getRobot);
  // Opens the form with something already in it. What the visitor typed is never replaced: a new message goes below it.
  let filled = {};
  function prefill(a = {}) {
    const sub = F("enquiry_subject"), msg = F("message");
    if (a.subject && (!sub.value.trim() || sub.value === filled.subject)) { sub.value = filled.subject = a.subject; syncChips(); }
    if (a.message && (!msg.value.trim() || msg.value === filled.message)) msg.value = filled.message = a.message;
    else if (a.message) {
      const more = a.message.replace(/^Hi Devik,\s+/, "");
      if (!msg.value.includes(more.trim())) msg.value = `${msg.value.trim()}\n\n${more}`;
    }
    if (a.subject || a.message) set("");
    $(".m-sent", wrap).hidden = true; form.hidden = false;
    setTimeout(() => (a.focus === "msg" && F("name").value ? F("message") : F("name")).focus(), 60);
  }
  function syncChips() { $$(".chip", wrap).forEach(c => c.setAttribute("aria-pressed", F("enquiry_subject").value.split(", ").includes(c.textContent))); }
  $(".m-chips", wrap).addEventListener("click", e => {
    const c = e.target.closest(".chip"); if (!c) return;
    const list = F("enquiry_subject").value.split(", ").filter(Boolean);
    const i = list.indexOf(c.textContent); i > -1 ? list.splice(i, 1) : list.push(c.textContent);
    F("enquiry_subject").value = list.join(", "); syncChips();
  });
  F("enquiry_subject").addEventListener("input", syncChips);
  wrap.addEventListener("click", async e => {
    const c = e.target.closest("[data-copy]"); if (!c) return;
    const ok = await copyText(c.dataset.copy);
    os.notify({ title: ok ? "Copied" : "Copy this", body: c.dataset.copy, app: "mail", silent: true });
  });
  $("#m-again", wrap).addEventListener("click", () => prefill());
  form.addEventListener("input", e => e.target.classList?.remove("invalid"));
  function read() {
    const d = Object.fromEntries(["name", "email", "phone", "enquiry_subject", "preferred_time", "message"].map(n => [n, F(n).value.trim()]));
    if (d.preferred_time && !/\bE[SD]?T\b|eastern/i.test(d.preferred_time)) try { d.preferred_time += ` (${new Intl.DateTimeFormat("en-US", { timeZoneName: "long" }).formatToParts(new Date()).find(x => x.type === "timeZoneName").value})`; } catch {}   // "Thursday after 2": say in which time zone
    return d;
  }
  // While a message is on its way Send only looks switched off: really disabling it would throw the keyboard focus away.
  const sending = on => sendB.setAttribute("aria-disabled", on);
  form.addEventListener("submit", async e => {
    e.preventDefault(); if (sendB.getAttribute("aria-disabled") === "true") return;
    const d = read();
    const bad = [!d.name && "name", !isEmail(d.email) && "email", !d.message && "message"].filter(Boolean);
    bad.forEach(n => F(n).classList.add("invalid"));
    if (bad.length) { set(bad.includes("email") && d.email ? "That email address doesn't look right." : "Please add your name, email and a message.", "bad"); F(bad[0]).focus(); sound("error"); return; }
    sending(true); set("Sending…");
    try { await deliver(d); } finally { sending(false); }
  });
  async function deliver(d) {
    await getRobot();
    if (robot?.works && !robot.token()) { set("Please tick “I'm not a robot”, then send again.", "bad"); $(".m-robot", wrap).scrollIntoView({ block: "nearest" }); return; }
    // 1. Formspree
    try {
      if (await viaFormspree(d)) { sent(d, "formspree"); return; }
      robot?.reset();
    } catch { /* network or blocked: try the next route */ }
    // 2. The Cloudflare Worker (only answers 200 when an email binding or KV inbox is configured)
    try {
      await api("contact", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ ...d, company_website: F("_gotcha").value }) }, 15000);
      sent(d, "worker");
    } catch (err) {
      if (err.status === 429) { set("You've sent a few already — please wait a minute and try again.", "bad"); return; }
      if (!robot?.works) robotLoad = null;      // no box so far: the next try loads it again
      // 3. Nothing else worked: hand off to the visitor's email app.
      location.href = mailto();
      set("", "by-mail");
      status.innerHTML = `If your email app didn't open, copy this message and send it to <a href="${esc(mailto())}">${EMAIL}</a>. Or call me: <a href="tel:${PHONE_TEL}">${PHONE}</a>.<button class="btn" type="button">${glyph("copy")}<span>Copy message</span></button>`;
      $("a", status).addEventListener("click", e => { e.currentTarget.href = mailto(); });
      $(".btn", status).addEventListener("click", async e => {
        const ok = await copyText(asText()); if (!ok) F("message").select();
        $("span", e.target.closest(".btn")).textContent = ok ? "Copied" : "Selected: now copy it";
      });
      $(".m-foot", wrap).scrollIntoView({ block: "nearest" });
      track("contact_mailto", {});
    }
  }
  // The message as plain text, read from the form at that moment, so later changes count too.
  function asText(forLink) {
    const d = read(), msg = Array.from(d.message), all = msg.length;
    // some mail apps fail on very long links, so a very long message is cut there, like on the home page
    while (forLink && encodeURIComponent(msg.join("")).length > 1800) msg.length = Math.floor(msg.length * .9);
    return [msg.join("") + (msg.length < all ? "…" : ""), "", d.name, d.email, d.phone, d.preferred_time && "Good time for a call: " + d.preferred_time].filter((x, i) => x || i === 1).join("\n");
  }
  const mailto = () => `mailto:${EMAIL}?subject=${encodeURIComponent(F("enquiry_subject").value.trim() || "Hello from your website")}&body=${encodeURIComponent(asText(true))}`;
  async function viaFormspree(d) {
    const ctl = new AbortController(), t = setTimeout(() => ctl.abort(), 15000);
    try {
      // the same fields as the home page's form, blank ones included, so every message looks the same in the inbox
      const f = new FormData(), token = robot?.token();
      for (const k in d) f.set(k, d[k] || "Not specified");
      f.set("_subject", "New enquiry: " + (d.enquiry_subject || "rivacomputech.com"));
      f.set("_gotcha", F("_gotcha").value);
      if (token) f.set("g-recaptcha-response", token);
      const r = await fetch(FORMSPREE, { method: "POST", signal: ctl.signal, headers: { accept: "application/json" }, body: f });
      let body = {}; try { body = await r.json(); } catch {}
      return r.ok && body.ok !== false;
    } finally { clearTimeout(t); }
  }
  function sent(d, how) {
    set(""); robot?.reset();
    try {
      const stamp = new Date().toISOString().slice(0, 16).replace("T", " ").replace(":", ".");
      fs.write(fs.join(fs.DOCS, `Sent\\${stamp} ${(d.enquiry_subject || "Message").replace(/[<>:"/\\|?*]/g, "").slice(0, 60)}.txt`),
        `To: Devik Patel <${EMAIL}>\nFrom: ${d.name} <${d.email}>${d.phone && `\nPhone: ${d.phone}`}\nSubject: ${d.enquiry_subject}${d.preferred_time && `\nWhen: ${d.preferred_time}`}\nDate: ${new Date().toString()}\n\n${d.message}\n`, { parents: true });
    } catch {}
    form.reset(); syncChips(); filled = {};
    form.hidden = true; $(".m-sent", wrap).hidden = false; $(".m-sent h3", wrap).focus();
    track("message_sent", { method: how });
    sound("chime");
  }
  prefill(args);
  return { onArgs: prefill };
}
