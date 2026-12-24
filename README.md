# Riva Computech: website

**rivacomputech.com has two faces:**

- **The home page (`/`)** is one page in plain words: what to do first when something breaks, what Riva
  does, who Devik is, what it costs, answers to common questions, and how to get in touch. Modest, with
  the feel of a computer desktop: a dark "screen" up top, app windows, and a taskbar for a menu.
- **rivaOS (`/desktop/`)** is the interactive version: a Windows 11-style desktop that runs in the
  browser, with windows, a file system, a PowerShell terminal and around 15 apps. It's linked from the
  home page's footer for anyone curious.

There is also a **digital business card** at `/card`, for the link behind a QR code or a text message.

It runs on **Cloudflare Workers**: static files are served from Cloudflare's edge, and a small Worker
adds the parts a static site can't do (edge info, weather, a backup contact endpoint).

No framework and no build step: plain HTML for the home page, native ES modules for rivaOS.

## The home page

`public/index.html` is the whole thing: HTML, CSS and script in one file. Sections, in order:

| Section | Link | What it's for |
| --- | --- | --- |
| **Hero** | `/#top` | The slogan, one sentence, and a box that asks "What's going on with your computers?" |
| **First aid** | `/#help` | Eight common problems, each with what to do first, what not to do, and what Devik does next |
| **Services** | `/#services` | Seven services in everyday words, then the technical terms in smaller type, then "Hands-on with" logos |
| **About Devik** | `/#about` | Photo, a few facts, and his own words (the line about working smarter is his, from the earlier site) |
| **Automation** | `/#automation` | A real offboarding script beside the same steps in plain words. *Run* walks through it; nothing really runs |
| **How it works, and what it costs** | `/#how` | Free call, then a fixed price for a project or a monthly fee for support |
| **Health check** | `/#health` | Eight questions answered *Yes*, *No* or *Not sure*, a score ring, and what to fix first |
| **Questions people ask** | `/#faq` | Twelve short answers in a native accordion |
| **Get in touch** | `/#contact` | The message form (with an optional good time for a call), phone, email and call hours |

**How the parts work**

- **The hero box has no buttons to choose from.** The visitor types, presses Enter and lands on the
  message form with their words already in it. A link such as `/?q=our+email+is+down#contact` does the same.
  While they type, a line appears if their words fit a first-aid guide: *Sounds like "Our email is down".
  See what to do first.* This is plain word matching in the browser (the `words` list in the script); nothing
  is sent anywhere until they press *Send message*.
- **Each first-aid guide has its own link** (`/#aid-email`, `#aid-hacked`, `#aid-lost`, `#aid-files`,
  `#aid-network`, `#aid-leaver`, `#aid-move`, `#aid-itleft`), handy to text to a client. Wide screens show
  the list beside the open guide; phones open them in place.
- **Call hours** appear in the header as a live line (open now, or when the next slot starts) and in the
  Contact section, where visitors elsewhere in the US also see them in their own time zone. The hours are
  Eastern Time and live in four places: `OPEN` in the script, `hoursAvailable` in the JSON-LD, the Contact
  section and the answer to "When can I call?". `HOURS` in `public/os/content.js`, `public/desktop/index.html`,
  `public/card.html` and `public/llms.txt` say them too. Change one and `npm test` lists the rest.
- **Health check:** *Not sure* counts as something to look at, not as a failure. The button at the end puts
  the result in the message box. Nothing is sent until the visitor presses *Send message*.
- **A forgiving form:** name, a phone number *or* an email, and a message, with clear error messages. If
  sending fails, the message stays put and the page offers the visitor's own email app with it filled in.
  The "I'm not a robot" box only loads when someone starts typing (see *The contact form*).
- **Light and dark:** the page follows the visitor's device, and the footer has *Auto*, *Light* and *Dark*.
  The hero, automation and contact sections are navy either way. The card page and rivaOS follow the same
  choice. The colors are the variables at the top of the page's CSS.
- **The taskbar** is the page's menu, kept quiet on purpose: line icons in one color, and the section on
  screen is a little brighter with a small blue mark. Phones get five items (First aid, Services, About,
  Health, Contact) and the bar slides away while someone is typing. Wide screens add *Top*, *Questions*, a
  clock and *Request a free call*.
- **Works without JavaScript:** every guide is open, the questions open and close, and the form still sends.
  The slogan types itself once per visit, and not at all for visitors who ask for reduced motion.
- **Fonts are served from this site** (`public/fonts/`: Inter, Space Mono, Cascadia Code, all under the open
  SIL license), so the home page contacts no font service. The outside scripts are Google Analytics
  and, once someone uses the form, Google reCAPTCHA.
- **Readable:** Inter at 18px, strong contrast, controls at least 44px tall. The text-size buttons in the
  footer go up to 22px and remember the choice.
- **Old links still work:** `/#why` goes to About; `/#terminal`, `/#settings` and `/#files` open rivaOS.
- **Page not found (`public/404.html`):** the same dark screen with a frown and a stop code, as a nod to the
  earlier site's 404 page. (The home page itself has no face.)

To change the wording, edit `public/index.html` directly, then run `npm test`. rivaOS has its own copy in
`public/os/content.js`; if a service or the bio changes, update both, and `public/llms.txt` too.

### Editing without code: `/?admin`

Devik's site editor, fitted to this page. Open `https://rivacomputech.com/?admin`, then click any text to change
it, or the photo to replace it (it is cropped square and saved in every size the site uses). *Title and
description* sets what Google shows. Visitors never load the editor (`public/admin.js`).

- **Publish** needs a GitHub access token. In GitHub: *Settings → Developer settings → Fine-grained tokens →
  Generate new token*, choose *Only select repositories* and this repository, give it *Contents: Read and
  write*, and set an expiry date. All the changes go in as one commit on the branch you name, and the site
  redeploys from there. The token is the lock: without one, nobody can change anything.
- GitHub's fine-grained tokens only work on repositories that belong to the person (or organization) making the
  token. **If Devik is to publish, the repository has to be in his account**, not only shared with him.
- **Edit and download** needs no token: it gives you the changed `index.html` to put in `public/`.
- The token is kept until the browser tab is closed. If one ever leaks, revoke it in GitHub.
- A question and its answer are updated in the structured data at the same time.
- Not covered: phone, email and call hours (they appear in several files), the names of the first-aid
  guides, adding or removing sections, and rivaOS and `llms.txt`, which have their own copy.

### Check before you publish: `npm test`

Several facts appear in more than one file: the slogan, phone, email, call hours, and every question (once on
the page and once in the structured data). `npm test` runs `tools/check.mjs`, which reads the files and says
exactly what no longer agrees. It also catches links, images and first-aid guides that lead nowhere. It needs
nothing installed beyond Node.

### The digital business card

`public/card.html` is the page at `/card`: photo, *Save contact*, call, email and a link to the free chat.
*Save contact* downloads `public/devik-patel.vcf`, which holds the same details plus the photo. If something
changes, edit both. Search engines are asked to skip both, because the home page is the one to find.

### How the copy is written

- **Modest.** No "senior", "expert", "best" or "leading", no digs at other providers, and no promises
  the business can't keep. Say what is done and let the reader judge.
- **True today.** 10+ years of experience, no Microsoft certifications claimed, no testimonials until
  there are real ones. Say *how* pricing works (fixed price or monthly fee) but not amounts. Replies come
  "usually within a few hours", which is Devik's own wording; don't turn it into a guarantee.
- **Plain, and in US spelling.** Short sentences. Name the business and the person ("Riva Computech",
  "Devik Patel") rather than "we", so a sentence still makes sense when it is quoted on its own.
- **First aid is advice people act on in a hurry.** Keep each step short and safe to do without help, and
  check it against the maker's own documentation before changing it.

## Search engines and AI assistants

The page is written to be found, and to be quoted accurately when someone asks an AI assistant about
the business.

- **Title, description and headings** describe the business in the words people search for
  ("small business IT support", "Microsoft 365", the service names).
- **Structured data** (the JSON-LD block in `<head>`) describes the business, where it works, its call
  hours, Devik, the services and the questions. The questions must match the page word for word;
  `npm test` checks that.
- **`public/llms.txt`** is a plain-text summary of the business for AI tools. Keep it in step with
  the page.
- **`public/robots.txt`** lets everyone in, AI crawlers included, and **`public/sitemap.xml`** lists
  both pages. Update `<lastmod>` there when the content changes.
- **Sources.** The two outside facts on the page link to where they come from: Microsoft Research for
  the MFA figure, and Microsoft's "shared responsibility" page for the backup answer.

Once the site is live on `rivacomputech.com`:

1. The domain is already verified in Search Console (Devik did this for the current site), so submit the
   sitemap again there. For a new domain: add the site to [Google Search Console](https://search.google.com/search-console) and
   [Bing Webmaster Tools](https://www.bing.com/webmasters), and submit
   `https://rivacomputech.com/sitemap.xml` in both. (Bing also supplies Microsoft Copilot's answers.)
2. In the Cloudflare dashboard, open **Security → Settings**, filter by **Bot traffic**, and open
   **AI Crawler and Agent access policies**. Leave *Search* and *Agents* on **Allow (do not block)**,
   which is the default for a new domain. If either is set to block, AI assistants can't read the site.
   *Training* is a separate choice.
3. Set up a Google Business Profile for Canton, Michigan. Local searches ("IT support near me") depend
   on that more than on anything in this repo.

```
public/                     ← everything the browser downloads (Workers Static Assets)
  index.html                ← the home page
  card.html                 ← digital business card (/card)
  devik-patel.vcf           ← the contact file it saves
  devik.jpg · devik-640.webp · devik-160.webp   ← Devik's photo
  admin.js                  ← the site editor, only loaded at /?admin
  email/riva-logo.png       ← logo in Devik's email signature. Don't delete or rename it
  fonts/                    ← Inter, Space Mono, Cascadia Code, and their license
  desktop/index.html        ← rivaOS: boot screen, no-JS fallback, SVG sprite (logo + icons)
  os/
    main.js                 ← boot: mounts the file system, starts the shell
    core.js                 ← helpers, settings, event bus, contact details, Formspree endpoint
    content.js              ← ALL of Riva Computech's copy (services, bio, health checks…)
    shell.js                ← desktop, taskbar, Start, Quick Settings, notifications, widgets, lock/power
    wm.js                   ← window manager: drag, resize, snap, snap layouts, dialogs
    fs.js                   ← virtual C:\ drive in IndexedDB (+ read-only C:\Riva built from content.js)
    ps.js                   ← the PowerShell interpreter (Terminal + Script Editor)
    ui.js                   ← menus, tooltips, dialogs, file picker, Properties, import/download
    apps.js · icons.js · wallpapers.js
    apps/*.js               ← one module per app, loaded on first launch
    os.css                  ← Fluent design tokens + shell styles (apps carry their own CSS)
  404.html                  ← "page not found": the dark screen with a frown
  og.png                    ← share image (source: tools/og.html)
  llms.txt                  ← plain-text summary of the business for AI assistants
  brand/ · assets/logos/ · favicon.* · robots.txt · sitemap.xml · _headers
tools/og.html               ← source for the share image
tools/check.mjs             ← npm test: do the facts agree, does every link lead somewhere
print/business-card/        ← business card: print PDF, editable SVGs, preview (not deployed)
src/worker.js               ← the Worker: /api/ping, /api/system, /api/version, /api/weather, /api/contact
wrangler.jsonc              ← Cloudflare config
```

## rivaOS (`/desktop/`)

### Apps

| App | What it does |
| --- | --- |
| **Welcome** | The introduction: slogan, "Request a free 30-min call", tiles into everything else. Opens at start-up. |
| **Riva Services** | The six services (plus *Ask about this*), **Why Riva** (`Compare-Object`), **How it works**. |
| **Health Check** | Eight toggles → score ring → "fix these first" → pre-filled message to Devik. Nothing is sent. |
| **About Devik** | Profile, `Get-ADUser devik` card, bio. |
| **Contact** | Mail compose → Formspree. Email/phone with copy and tap-to-call. Keeps a copy in *Documents › Sent*. |
| **Terminal** | Tabs + a real little PowerShell: files, pipes, `>` redirection, variables, `if`/`foreach`, scripts. |
| **Script Editor** | Highlighted `.ps1` editor with **Run**. `C:\Riva\Scripts\Offboard-User.ps1` runs against a simulated tenant. |
| **File Explorer** | Home / This PC, breadcrumbs, search, grid & details, cut/copy/paste, rename, Recycle Bin, drag & drop, upload/download. |
| **Notepad · Paint · Photos · Calculator** | The classics, saving into the virtual file system. |
| **Browser** | Address bar + start page. Sites that refuse embedding get an "open in new tab" button. |
| **Settings** | Light/dark/auto, accent colours, wallpapers (or your own picture), taskbar, text size, motion, storage & reset, rivaOS Update, About (shows the Cloudflare data centre that served you). |
| **Task Manager** | Open windows as processes (End task), live CPU / memory / frame-rate / edge-latency graphs. |

**The shell:** snap by dragging to edges or corners, snap layouts on the maximize button, Start with
search across apps, services, settings and files (no match → *Ask Devik about "…"*), right-click menus
everywhere, Quick Settings (dark mode, night light, Do not disturb, brightness, volume), notification
centre and calendar, widgets (weather, edge info, status), lock screen, restart and shut down. Keyboard:
<kbd>Ctrl</kbd>+<kbd>Esc</kbd> or a tap of <kbd>⊞</kbd>/<kbd>⌘</kbd> for Start, <kbd>Ctrl</kbd>+<kbd>Shift</kbd>+<kbd>Esc</kbd> for Task Manager.

**Deep links:** `/desktop/#services`, `#why`, `#automation`, `#health`, `#about`, `#contact`, `#svc-m365`…
open the matching app, and the address bar follows the focused app so links can be shared.

**Phones:** below ~760px wide, windows open full-screen and the taskbar becomes a scrolling app switcher.

**Privacy:** files live only in the visitor's browser (IndexedDB). Settings → Privacy & storage explains
this and has a reset button.

## Run it locally

```bash
npm install
npm run dev          # http://localhost:8787 (home page) and /desktop/ (rivaOS), Worker included
```

A plain static server works too (`python3 -m http.server -d public 8080`). Edge info and weather then
show as unavailable, and the contact form still works through Formspree.

## Deploy to Cloudflare

**Easiest: connect the repo (deploys on every push).** Cloudflare dashboard → *Workers & Pages* →
*Create* → *Import a repository* → pick this repo. Leave the build command empty; the deploy command
is `npx wrangler deploy`. Set the production branch to `main`.

**Or from your machine:**

```bash
npx wrangler login
npm run deploy
```

Either way the site is live at `https://rivaos.<your-subdomain>.workers.dev`.

**Custom domain (`rivacomputech.com`).** Add the domain to Cloudflare (change the nameservers at
your registrar), then either uncomment `routes` in `wrangler.jsonc` and redeploy, or go to the Worker →
*Settings* → *Domains & Routes* → *Add* → *Custom domain* for `rivacomputech.com` and `www.rivacomputech.com`.
Cloudflare creates the DNS records and certificate. Then delete the old GitHub Pages `A`/`CNAME`
records and turn off GitHub Pages (repo *Settings → Pages*). This repo no longer deploys to Pages:
the site lives in `public/`.

## The contact form

Messages go to **Formspree** (`https://formspree.io/f/xvkkjper`, set in `public/os/core.js` → `FORMSPREE`),
which forwards them to the address set in the Formspree account (rivacomputech@gmail.com when this was written). In the Formspree dashboard it's worth turning on
*Restrict to domain* (`rivacomputech.com`) once the domain is live. The form has a `_gotcha` honeypot.

**"I'm not a robot".** Devik's Formspree form is set up with Google reCAPTCHA (v2, tick box). Both forms show the
box, using `public/os/captcha.js`, which holds the public site key. The key belongs to rivacomputech.com, so
the box is left out on any other address (localhost, a `*.workers.dev` preview), and Formspree may then refuse
messages sent from there. If Devik ever turns reCAPTCHA off in Formspree, set `used` to `false` in that file.

If Formspree can't be reached, the app tries the Worker's `/api/contact`, then opens the visitor's own
email app with the message filled in, so an enquiry is never lost.

**Optional: Cloudflare-native email instead of (or as well as) Formspree.** ⚠️ Email for
`@rivacomputech.com` runs on **Zoho Mail**, and turning on *Email Routing* would take over the domain's mail
records and stop it. Only do this if the email has moved elsewhere, or use a subdomain. Then: enable
*Email Routing*, verify rivacomputech@gmail.com as a destination, then uncomment `send_email` in
`wrangler.jsonc` and deploy. `CONTACT_FROM` must be an address on the domain. To also keep every message
in Workers KV: `npx wrangler kv namespace create INBOX` and uncomment `kv_namespaces`. The Worker validates
input, blocks cross-site posts, rate-limits to 5 messages a minute per visitor, and strips header injection.

## Weather

The widgets' weather comes from **MET Norway** (free, including commercial use, CC BY 4.0; credited in
the widget). The Worker rounds the visitor's approximate Cloudflare location to ~10 km, caches each area
for 30 minutes, and stores nothing. The User-Agent identifies the site, as MET Norway's terms require.

## Share image

`public/og.png` (1200×630) is rendered from `tools/og.html`, which mirrors the home page's hero: the dark
screen, the logo, the slogan in Space Mono (white, then blue) and the bloom. To change it, edit that page,
serve the repo root (`python3 -m http.server 8090`), open `http://localhost:8090/tools/og.html` at 1200×630
and screenshot it. Then bump `?v=` on the `og:image` / `twitter:image` URLs in `public/index.html` and
`public/desktop/index.html` (and the `image` line in the home page's JSON-LD) so LinkedIn, Slack and others
fetch the new image instead of a cached one.

## Editing the content

The home page's wording is in **`public/index.html`**. rivaOS's copy lives in **`public/os/content.js`**:
tagline, services, comparison, steps, health checks, profile and bio. The Welcome, Services, Health Check, About and Contact apps, the read-only `C:\Riva` folder and
the terminal (`Get-Service`, `Get-ADUser devik`) all read from it. Email and phone live in `public/os/core.js`.

Honesty rules for copy: **10+ years**, **no Microsoft certifications** (none are claimed), and
**no testimonials** until there are real ones. See *How the copy is written* above for the rest.

## ⚠️ TODO (from Devik)

1. **Put this site on the domain.** rivacomputech.com still shows Devik's earlier single-page site. Its files match
   `rivacomputech/test-website` on GitHub, whose README says a Cloudflare project deploys it from GitHub
   (`website` in its `wrangler.jsonc`). This repo's project is called `rivaos`. To switch, connect Devik's Cloudflare project to this repository (or a copy of it
   in his account, which also lets him use the site editor) and set `name` in `wrangler.jsonc` to that
   project's name, or move the domain as described in *Deploy to
   Cloudflare*. Afterwards, send one real message through the form to check that it arrives.
2. **Phone numbers.** The website shows (313) 405-7164; the printed card and `/card` show (734) 765-9182.
   Confirm that's intended, or pick one.
3. **Email.** The site and `/card` show devik.patel@rivacomputech.com. The printed card still shows the Gmail
   address; change it in `print/business-card/build.py` before the next print run.
4. **Read the answers.** *First aid* and *Questions people ask* speak for Devik. He should read them once, in
   particular the costs, the call hours, "Where does Riva Computech work?" and "Is Riva Computech the right
   fit for my business?", and change anything that isn't how he'd put it.

## Brand

**Slogan:** *You mind your business. We'll mind your computers.*

The logo is the **riva wordmark**: rounded, connected letters in brand blue **`#0067c0`**. Where the
full name is needed, "COMPUTECH" is set in small, widely spaced capitals underneath. It's the Start
button, the boot screen, the Welcome header and the share image.

| File | Use |
| --- | --- |
| `public/brand/riva-logo.svg` (= `public/logo.svg`) | The wordmark, brand blue, for light backgrounds |
| `public/brand/riva-logo-white.svg` | White, for dark or photo backgrounds |
| `public/brand/riva-icon.svg` | Square app icon: white wordmark on a blue tile (favicon, home-screen icon) |
| `public/brand/riva-computech-logo.svg` · `-white.svg` | Full lockup: wordmark + COMPUTECH (outlined, no font needed) |

**Business card:** `print/business-card/` has the print-ready PDF (3.5 × 2 in, 1/8 in bleed), editable
SVGs for both sides, and a preview. See its README for print and editing notes.

In the site, the wordmark is one SVG symbol (`#rivaLogo` in `public/index.html`) coloured by the
`--logo` token: `#0067c0` in light mode, `#3d9bf0` in dark mode so it stays readable.

rivaOS is an original design: the wallpapers, icons and artwork are drawn for this site, the Start button
is the riva logo, and the Welcome app carries a trademark disclaimer, so it doesn't look affiliated with Microsoft.
