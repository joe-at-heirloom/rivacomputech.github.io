# Riva Computech: website

| Page | File | What it is |
| --- | --- | --- |
| **Home page** (`/`) | `public/index.html` | The site: services, health check, first aid, questions and the message form |
| **Digital business card** (`/card`) | `public/card.html` | For a QR code or a text message. *Save contact* adds Devik to the phone |
| **rivaOS** (`/desktop/`) | `public/desktop/`, `public/os/` | A Windows 11-style desktop that runs in the browser. Linked from the home page's footer |
| **Page not found** | `public/404.html` | A PowerShell error with working links |

Plain HTML, CSS and JavaScript: no framework and no build step. It is set up for **Cloudflare Workers**: static files
come from Cloudflare's edge, and a small Worker adds what a static site can't do for rivaOS (weather, connection info,
a backup contact address). The home page, the card and the 404 page need nothing but a plain web server. Always publish the
whole `public/` folder, not only `index.html`: the pages load their fonts, photo and logos from it.

> When this was written (December 2026), rivacomputech.com was served from Devik's own copy of the site, not from this
> repository. A change here goes live once it reaches that copy, or once the domain points here (see *Deploy to Cloudflare*).

## The home page

One file holds the page's styles, content and script. **The page Devik put live is the reference** for its look,
its wording and its voice ("I", not "we"). Everything below builds on it.

| Section | Link | What it is |
| --- | --- | --- |
| Hero | `/#home` | Slogan, two buttons, "Something broken?", and a PowerShell window that answers |
| Services | `/#services` | Six services, then fixed-price projects and ongoing support |
| Why Riva | `/#why` | `Compare-Object $TypicalProvider $RivaComputech` |
| Automation | `/#automation` | A real offboarding script. *Run* plays it back; nothing is really run |
| Health check | `/#health` | Eight switches, a score, what to fix first, and a button that puts the result in the message |
| About | `/#about` | Photo, `Get-ADUser devik`, and Devik's own words |
| First aid | `/#firstaid` | Six guides for when something breaks: what to do first, what not to do, when to call |
| Questions | `/#faq` | Six short answers |
| Contact | `/#contact` | How it works, the message form, phone, email and call times |

**Good to know**

- **Guides have their own links** (`/#aid-email`, `#aid-hacked`, `#aid-lost`, `#aid-files`, `#aid-network`, `#aid-itleft`),
  so one can be texted to a client.
- **The terminal understands plain English.** "our email is down" or "I lost my laptop" shows the start of the matching guide,
  read from the First aid section, so there is one copy to edit. It also answers questions about cost, hours, where Devik
  works and how to reach him, reads out answers from the Questions section, and offers to send anything else to Devik. It is
  word matching in the browser (`WORDS` and the lines below it in the script); nothing typed there is sent anywhere.
- **The taskbar** is the menu. On wide screens it also shows when it's a good time to call, from the hours in `OPEN`.
  It doesn't know about holidays.
- **The form offers times for a call**: half hours inside the hours in `OPEN`, over the next seven days, from three hours ahead,
  in the visitor's own time zone. It only fills in *When*: nothing is booked, and it doesn't know about holidays, days off or
  other calls. The page says "I'll confirm it by email", so each of these messages needs a reply.
- **Dark mode** follows the visitor's device until they pick one with the sun/moon button.
- **Without JavaScript** everything can still be read, but a message may not arrive: the script draws the "I'm not a robot"
  box that Formspree asks for. Phone and email still work.
- Links on this page are relative (`logo.svg`, not `/logo.svg`), so it also works from a subfolder or a preview address.

### If this changes, change it here too

`npm test` compares the copies and names the ones that no longer agree.

| Fact | Where it appears |
| --- | --- |
| **Call hours** | `index.html`: structured data at the top (what `npm test` compares with), `OPEN` in the script, the form's *Best times for a call*, the line under the phone number, the terminal's answer. Also `card.html`, `os/content.js`, `desktop/index.html`, `llms.txt` |
| **Phone and email** | `index.html`, `card.html`, `devik-patel.vcf`, `os/core.js`, `desktop/index.html`, `llms.txt`, and the printed card |
| **Slogan** | `index.html`, `card.html`, `os/content.js`, `desktop/index.html`, `llms.txt`, and the share image |
| **A service, the comparison, the steps, the health check, the bio or the script** | `index.html` and `os/content.js` (compared word for word). Services also in `desktop/index.html` and `llms.txt`, in plain sentences: check those by hand |
| **The reCAPTCHA key** | `index.html` and `os/captcha.js` |
| **A first-aid guide** | `index.html` (the button, the guide, and its line in `WORDS`), `llms.txt` |

`npm test` runs `tools/check.mjs`. It also finds links, images and `#anchors` that lead nowhere, and needs nothing but Node.

### Keep it true

- 10+ years of experience, a BSc in Information Technology, no Microsoft certifications claimed, no invented
  testimonials, no published prices.
- First aid is advice people act on in a hurry. Keep each step short and safe to do without help, and check it against
  the maker's own documentation before changing it.
- US spelling on the pages.

## Privacy

The footer of the home page says what the site uses; the message form and the card link to it (`/#privacy`).
If something is added or removed (analytics, the form service, reCAPTCHA), change that text as well.

- **Google Analytics** (`G-9PCY0YE3SE`) counts visits. It also gets two events: `message_sent` when a message goes
  through, and `call` when someone taps the phone number. In Analytics, mark both as *key events* to see which
  visits turn into work. The card reports taps on its buttons (`card_call`, `card_save_contact` and so on).
- **Google reCAPTCHA** loads when someone gets close to the form, not on every visit.
- Fonts are served from the site itself (`public/fonts/`: Inter and Cascadia Code, under the open SIL license).

## Search engines and AI assistants

- The **title, description and headings** use the words people search for.
- The **structured data** (the JSON-LD block in `<head>`) describes the business, where it works, its call hours, Devik
  and the services.
- **`public/llms.txt`** is a plain-text summary for AI tools.
- **`public/robots.txt`** lets everyone in, AI crawlers included. **`public/sitemap.xml`** lists the home page; update
  `<lastmod>` when its content changes. The card and rivaOS ask search engines to leave them out, because the home
  page is the one to find.

Worth doing in the accounts themselves:

1. In [Google Search Console](https://search.google.com/search-console) and
   [Bing Webmaster Tools](https://www.bing.com/webmasters), submit `https://rivacomputech.com/sitemap.xml`. (Bing also
   supplies Microsoft Copilot's answers.)
2. In the Cloudflare dashboard: **Security → Settings**, filter by **Bot traffic**, open **AI Crawler and Agent access
   policies**. Leave *Search* and *Agents* on **Allow (do not block)**, or AI assistants can't read the site.
   *Training* is a separate choice.
3. A Google Business Profile helps with searches like "IT support near me", but Google only allows one for a business
   that meets customers in person. A remote-only business doesn't qualify.
4. A few real quotes from clients, with their permission, would do more for the page than any other addition.

## What's where

```
public/                     ← everything the browser downloads (Workers Static Assets)
  index.html                ← the home page
  card.html                 ← digital business card (/card)
  devik-patel.vcf           ← the contact file it saves
  404.html                  ← page not found
  devik-640.webp · devik-160.webp   ← Devik's photo, as the pages show it
  devik.jpg                 ← the same photo for search engines (named in the structured data)
  og.jpg                    ← share image (og.png: the same picture, for links shared before December 2026)
  email/riva-logo.png       ← logo in Devik's email signature. Don't delete or rename it
  fonts/                    ← Inter, Cascadia Code, and their license
  brand/ · assets/logos/ · logo.svg · favicon.* · apple-touch-icon.png
  llms.txt · robots.txt · sitemap.xml · _headers
  desktop/index.html        ← rivaOS: boot screen, no-JavaScript version, SVG sprite (logo + icons)
  os/
    main.js                 ← boot: mounts the file system, starts the shell
    core.js                 ← helpers, settings, event bus, contact details, Formspree address
    content.js              ← rivaOS's copy of the services, bio, comparison, steps and health check
    captcha.js              ← the "I'm not a robot" box for the Contact app (the home page has its own)
    shell.js                ← desktop, taskbar, Start, Quick Settings, notifications, widgets, lock/power
    wm.js                   ← window manager: drag, resize, snap, snap layouts, dialogs
    fs.js                   ← virtual C:\ drive in IndexedDB (+ read-only C:\Riva built from content.js)
    ps.js                   ← the PowerShell interpreter (Terminal + Script Editor)
    ui.js                   ← menus, tooltips, dialogs, file picker, Properties, import/download
    apps.js · icons.js · wallpapers.js
    apps/*.js               ← one module per app, loaded on first launch
    os.css                  ← design tokens + shell styles (apps carry their own CSS)
src/worker.js               ← the Worker: /api/ping, /api/system, /api/version, /api/weather, /api/contact
wrangler.jsonc              ← Cloudflare config
tools/check.mjs             ← npm test: do the facts agree, does every link lead somewhere
tools/og.html               ← an earlier share image, with an older slogan. Not used any more
print/business-card/        ← business card: print PDF, editable SVGs, preview (not deployed)
```

## The message form

Messages go to **Formspree** (`https://formspree.io/f/xvkkjper`: the form's `action` in `index.html`, and `FORMSPREE` in
`os/core.js`), which forwards them to the address set in Devik's Formspree account. In the Formspree dashboard it's worth
turning on *Restrict to domain* (`rivacomputech.com`). Hidden fields: `_subject` and `_gotcha` (a trap for bots). The health
check writes the visitor's score and gaps into the message itself.

**"I'm not a robot".** The Formspree form is set up with Google reCAPTCHA (v2, tick box). The home page's script draws the
box; rivaOS does it in `public/os/captcha.js`. Both hold the public site key. The key belongs to rivacomputech.com, so the
box is left out on any other address (localhost, a `*.workers.dev` preview), and Formspree may then refuse messages sent
from there. If reCAPTCHA is ever turned off in Formspree, set `CAPTCHA_ON` in `index.html` and `used` in `os/captcha.js`
to `false`.

**A message is never lost.** If the box can't load or Formspree says no, the home page keeps what was typed and offers a link
that opens it, filled in, in the visitor's own email app. rivaOS tries the Worker's `/api/contact` first, then does the same.

**Optional: email straight from Cloudflare instead of Formspree.** ⚠️ Leave this off while the domain's mailboxes are hosted
elsewhere (Zoho, at the time of writing). *Email Routing* needs sole control of the domain's MX records; Cloudflare refuses to
turn it on (error 2008), and deleting the existing MX records to get past that stops incoming mail. If the mailboxes ever move:
enable *Email Routing*, verify the destination address, uncomment `send_email` in `wrangler.jsonc` and deploy. `CONTACT_FROM`
must be an address on the domain. To also keep every message in Workers KV: `npx wrangler kv namespace create INBOX` and
uncomment `kv_namespaces`. The Worker checks the input, blocks cross-site posts, allows 5 messages a minute per visitor, and
strips header injection.

## rivaOS (`/desktop/`)

| App | What it does |
| --- | --- |
| **Welcome** | The introduction: slogan, "Request a free 30-min call", tiles into everything else. Opens at start-up |
| **Riva Services** | The six services (plus *Ask about this*), **Why Riva** (`Compare-Object`), **How it works** |
| **Health Check** | Eight switches → score → "fix these first" → pre-filled message to Devik. Nothing is sent |
| **About Devik** | Profile, `Get-ADUser devik`, bio |
| **Contact** | The message form. Email and phone with copy and tap-to-call. Keeps a copy in *Documents › Sent* |
| **Terminal** | Tabs and a real little PowerShell: files, pipes, `>` redirection, variables, `if`/`foreach`, scripts |
| **Script Editor** | Highlighted `.ps1` editor with **Run**. `C:\Riva\Scripts\Offboard-User.ps1` runs against a simulated tenant |
| **File Explorer** | Home / This PC, breadcrumbs, search, cut/copy/paste, rename, Recycle Bin, drag & drop, upload/download |
| **Notepad · Paint · Photos · Calculator** | The classics, saving into the virtual file system |
| **Browser** | Address bar and start page. Sites that refuse embedding get an "open in new tab" button |
| **Settings** | Light/dark/auto, accent colors, wallpapers, taskbar, text size, motion, storage and reset, update, about |
| **Task Manager** | Open windows as processes (End task), live CPU / memory / frame-rate / edge-latency graphs |

**The shell:** snap by dragging to edges or corners, snap layouts on the maximize button, Start with search across apps,
services, settings and files, right-click menus, Quick Settings, notification center and calendar, widgets (weather,
connection info), lock screen, restart and shut down. <kbd>Ctrl</kbd>+<kbd>Esc</kbd> opens Start,
<kbd>Ctrl</kbd>+<kbd>Shift</kbd>+<kbd>Esc</kbd> opens Task Manager.

**Deep links:** `/desktop/#services`, `#why`, `#automation`, `#health`, `#about`, `#contact`, `#svc-m365`… open the matching app.

**Phones:** below about 760px wide, windows open full-screen and the taskbar becomes a scrolling app switcher.

**Files** live only in the visitor's browser (IndexedDB). Settings → Privacy & storage explains this and has a reset button.

**Weather** in the widgets comes from **MET Norway** (free, including commercial use, CC BY 4.0; credited in the widget). The
Worker rounds the visitor's approximate Cloudflare location to about 10 km, caches each area for 30 minutes and stores nothing.
The User-Agent names the site, as MET Norway's terms require. Without the Worker (a plain web server, or the live site as it is
served today) the widget says the weather isn't available.

rivaOS is an original design: the wallpapers, icons and artwork are drawn for this site, the Start button is the riva logo, and
the Welcome app says it isn't affiliated with Microsoft.

## Run it on your own computer

```bash
npm install
npm run dev          # http://localhost:8787 (home page) and /desktop/ (rivaOS), Worker included
npm test             # do the facts still agree, does every link lead somewhere
```

A plain web server works too (`python3 -m http.server -d public 8080`), without weather and connection info.

## Deploy to Cloudflare

**Easiest: connect the repository (deploys on every push).** Cloudflare dashboard → *Workers & Pages* → *Create* →
*Import a repository* → pick this one. Name the project `rivaos`, like `name` in `wrangler.jsonc`. Leave the build command
empty; the deploy command is `npx wrangler deploy`. Set the production branch to `main`.

**Or from your own computer:** `npx wrangler login`, then `npm run deploy`.

Either way the site is at `https://rivaos.<your-subdomain>.workers.dev`.

**The real domain.** Add `rivacomputech.com` to the same Cloudflare account. If the domain still points somewhere else (GitHub
Pages, another project), remove it there first. Then do one of these, for both `rivacomputech.com` and `www.rivacomputech.com`:

- Uncomment `routes` in `wrangler.jsonc` and deploy. From a connected repository, that push moves the live domain at once,
  without asking.
- Or add them in the dashboard: the Worker's *Settings → Domains & Routes → Add → Custom domain*. It refuses a name that still
  has a `CNAME`: delete that record under *DNS → Records*, for these two names only.

Leave the domain's MX and TXT records alone: the email depends on them. Once it's live, redirect `www` to `rivacomputech.com`
in the dashboard (*Rules → Redirect Rules*), and send one real message through the form to see it arrive.

`public/_headers` sets security headers and how long browsers keep files. It asks browsers to use HTTPS only, for a day at a
time; once the domain has run here for a while, raise that to a year.

## Share image

`public/og.jpg` (1200×630) is what LinkedIn, Slack and others show next to a link. To replace it, save the new picture under a
new name and change `og:image` in `index.html`, `card.html` and `desktop/index.html`, and `image` in the structured data.
Those services keep the old picture for a long time if only the file changes.

## Brand

**Slogan:** *Senior-level IT. No ticket queue.*

The logo is the **riva wordmark**: rounded, connected letters in brand blue **`#0067c0`**, with "COMPUTECH" in small, widely
spaced capitals underneath where the full name is needed.

| File | Use |
| --- | --- |
| `public/logo.svg` (= `public/brand/riva-computech-logo.svg`) | Full logo, brand blue, for light backgrounds |
| `public/brand/riva-computech-logo-white.svg` | Full logo in white, for dark or photo backgrounds |
| `public/brand/riva-logo.svg` · `riva-logo-white.svg` | The wordmark alone |
| `public/brand/riva-icon.svg` | Square app icon: white wordmark on a blue tile |

**Business card:** `print/business-card/` has the print-ready PDF (3.5 × 2 in, 1/8 in bleed), editable SVGs for both sides, and a
preview. See its README for print and editing notes.

## For Devik to confirm

1. **Phone numbers.** The website shows (313) 405-7164. The business card, `/card` and the contact file show (734) 765-9182.
   Is that on purpose?
2. **First aid and Questions.** Read the six guides and the six answers once: they speak for you.
3. **Call times in the form (new).** Visitors can pick a day and a half hour inside your call hours, holidays included, and read
   "I'll confirm it by email". Is that all right?
4. **The offboarding script.** It now stops if a step fails (two new lines near the top). Run it once in a test tenant before
   giving it to anyone. It doesn't move OneDrive files, and it doesn't check for mailboxes over 50 GB or legal holds.
5. **The privacy text** in the footer. Does it cover everything you do with messages?
6. **Your words that changed**, for accuracy, plain English or search:
   - The promise under *Send*: "and I never sell them" was "never shared or sold", because messages pass through Formspree.
   - The page title and the search description.
   - Three Microsoft 365 ticks, and the health check's texts on MFA, backup, devices and DMARC.
   - One tick under the main buttons: "Fixed-price projects" was "Evenings & weekends too".
   - "Remote IT support" was "Remote support" (top of the page and footer).
   - The hints in the form's *Subject* and *When* boxes. The call hours are now one line under the phone number.
   - The short messages: after *Save contact* on the card ("Open the file to add me to your contacts" was "Contact file
     downloaded"), and in the form when something is missing or doesn't go through.
