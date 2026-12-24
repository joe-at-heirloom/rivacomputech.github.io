# Riva Computech: website

**rivacomputech.com has two faces:**

- **The home page (`/`)** is Devik's live page, kept word for word, with a few things built on top of it: first
  aid for when something breaks, a terminal that understands plain English, common questions, and live call hours.
- **rivaOS (`/desktop/`)** is the interactive version: a Windows 11-style desktop that runs in the
  browser, with windows, a file system, a PowerShell terminal and around 15 apps. It's linked from the
  home page's footer.

There is also a **digital business card** at `/card`, for the link behind a QR code or a text message.

It runs on **Cloudflare Workers**: static files are served from Cloudflare's edge, and a small Worker
adds the parts a static site can't do (edge info, weather, a backup contact endpoint).

No framework and no build step: plain HTML for the home page, native ES modules for rivaOS.

## The home page

`public/index.html` is the whole thing: HTML, CSS and script in one file. **The page that is live on
rivacomputech.com is the reference** for its design, wording and tone ("I", not "we"). New parts use the same
colors, cards, app windows and `PS>` labels.

| Section | Link | | What it is |
| --- | --- | --- | --- |
| **Hero** | `/#home` | live + | Slogan, two buttons, a working PowerShell window. *Added:* live call hours, a link to First aid |
| **Services** | `/#services` | live | Six services, then one-off projects and ongoing support |
| **Why Riva** | `/#why` | live | `Compare-Object $TypicalProvider $RivaComputech` |
| **Automation** | `/#automation` | live | A real offboarding script. *Run* plays it; nothing really runs |
| **First aid** | `/#firstaid` | **new** | Eight common problems: what to do first, what not to do, and what Devik does next |
| **Health check** | `/#health` | live | Eight switches, a score, what to fix first, and a button that puts it in the message |
| **About** | `/#about` | live | Photo, `Get-ADUser devik`, and his own words |
| **Questions** | `/#faq` | **new** | Twelve short answers |
| **Contact** | `/#contact` | live + | How it works, contact details and the message window. *Added:* a phone field, tap-to-call |

**What was built on top, and how it works**

- **First aid.** Each guide has its own link (`/#aid-email`, `#aid-hacked`, `#aid-lost`, `#aid-files`,
  `#aid-network`, `#aid-leaver`, `#aid-move`, `#aid-itleft`), handy to text to a client. Wide screens show the
  list beside the open guide; phones open them in place.
- **The terminal understands plain English.** Type "our email is down" or "I lost my laptop" and it prints the
  matching guide, read from the First aid section, so there is only one copy to edit. It also answers questions
  about cost and hours, and offers to send anything else to Devik. This is word matching in the browser (the
  `WORDS` list in the script); nothing is sent anywhere. All the original commands still work.
- **Call hours** appear at the top as a live line (a tap calls when it's a good time, otherwise it goes to the
  form), and visitors elsewhere in the US also see them in their own time zone. The hours don't know about
  holidays. They are written in several places; change them and `npm test` lists the ones that are left.
- **Old links still work:** `/#help` goes to First aid; `/#terminal`, `/#settings` and `/#files` open rivaOS.

**What was fixed on the way**

- The message form no longer gets stuck when the "I'm not a robot" box can't load, and if sending fails the
  message stays put, with a link that opens it in the visitor's own email app.
- Google's reCAPTCHA loads when the form comes near, not on every visit. Fonts come from this site
  (`public/fonts/`: Inter and Cascadia Code, under the open SIL license), so the page contacts no font service.
- `cls` in the terminal no longer removes the prompt. Phones get labels under the taskbar icons, and nothing in
  the terminal or the profile card is cut off.
- Color contrast, heading order and screen-reader labels pass an automated accessibility check (axe), in light and dark.
- Without JavaScript everything can still be read, and the form still posts.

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

`public/card.html` is the page at `/card`: photo, *Save contact*, email, call, website and hours.
*Save contact* downloads `public/devik-patel.vcf`, which holds the same details plus the photo. If something
changes, edit both. Search engines are asked to skip both, because the home page is the one to find.

### Keep it true

The home page sets the tone. Whatever is added should be something Devik would say, and true today: 10+ years of
experience, no Microsoft certifications claimed, no testimonials until there are real ones, no published prices.
US spelling. First aid is advice people act on in a hurry, so keep each step short and safe to do without help,
and check it against the maker's own documentation before changing it.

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
  fonts/                    ← Inter, Cascadia Code, and their license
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
  404.html                  ← "page not found": a PowerShell error with working links
  og.png                    ← share image, shown when someone shares a link
  llms.txt                  ← plain-text summary of the business for AI assistants
  brand/ · assets/logos/ · favicon.* · robots.txt · sitemap.xml · _headers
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

`public/og.png` (1200×630) is the one from the live site. To replace it, save a new picture under the same name
and add `?v=2` (then 3, and so on) to the `og:image` / `twitter:image` addresses in `public/index.html` and
`public/desktop/index.html`, so LinkedIn, Slack and others fetch the new one.

## Editing the content

The home page's wording is in **`public/index.html`**. rivaOS's copy lives in **`public/os/content.js`**:
tagline, services, comparison, steps, health checks, profile and bio. The Welcome, Services, Health Check, About and Contact apps, the read-only `C:\Riva` folder and
the terminal (`Get-Service`, `Get-ADUser devik`) all read from it. Email and phone live in `public/os/core.js`.

Honesty rules for copy: **10+ years**, **no Microsoft certifications** (none are claimed), and
**no testimonials** until there are real ones. See *Keep it true* above.

## ⚠️ TODO (from Devik)

1. **Put this site on the domain.** rivacomputech.com still shows the page this one is built on. Its files match
   `rivacomputech/test-website` on GitHub, whose README says a Cloudflare project deploys it from GitHub
   (`website` in its `wrangler.jsonc`). This repo's project is called `rivaos`. To switch, connect Devik's Cloudflare project to this repository (or a copy of it
   in his account, which also lets him use the site editor) and set `name` in `wrangler.jsonc` to that
   project's name, or move the domain as described in *Deploy to
   Cloudflare*. Afterwards, send one real message through the form to check that it arrives.
2. **Phone numbers.** The website shows (313) 405-7164; the printed card and `/card` show (734) 765-9182.
   Confirm that's intended, or pick one.
3. **Email.** The site and `/card` show devik.patel@rivacomputech.com. The printed card still shows the Gmail
   address; change it in `print/business-card/build.py` before the next print run.
4. **Read the answers.** *First aid* and *Questions people ask* are new and speak for Devik in the first person. Devik should read them once, in
   particular the costs, the call hours, "Where does Riva Computech work?" and "Is Riva Computech the right
   fit for my business?", and change anything that isn't how they'd put it.

## Brand

**Slogan:** *Senior-level IT. No ticket queue.*

The logo is the **riva wordmark**: rounded, connected letters in brand blue **`#0067c0`**. Where the
full name is needed, "COMPUTECH" is set in small, widely spaced capitals underneath. It's the Start
button, the boot screen, the Welcome header and the share image.

| File | Use |
| --- | --- |
| `public/brand/riva-logo.svg` | The wordmark, brand blue, for light backgrounds |
| `public/brand/riva-logo-white.svg` | White, for dark or photo backgrounds |
| `public/brand/riva-icon.svg` | Square app icon: white wordmark on a blue tile (favicon, home-screen icon) |
| `public/brand/riva-computech-logo.svg` · `-white.svg` | Full lockup: wordmark + COMPUTECH (outlined, no font needed). `public/logo.svg` is the same file, used on the home page, `/card` and the 404 page |

**Business card:** `print/business-card/` has the print-ready PDF (3.5 × 2 in, 1/8 in bleed), editable
SVGs for both sides, and a preview. See its README for print and editing notes.

In dark mode the home page, `/card` and the 404 page turn the logo white. rivaOS draws the wordmark itself
(`#rivaLogo` in `public/desktop/index.html`), colored by the `--logo` token: `#0067c0` light, `#3d9bf0` dark.

rivaOS is an original design: the wallpapers, icons and artwork are drawn for this site, the Start button
is the riva logo, and the Welcome app carries a trademark disclaimer, so it doesn't look affiliated with Microsoft.
