/* The "I'm not a robot" box (Google reCAPTCHA v2) for rivaOS's Contact app. The home page has its own, simpler copy.
   The Formspree form it guards belongs to Devik, who set the key up for his domain.

   · Nothing is loaded from Google until someone starts filling in the form.
   · The key only works on rivacomputech.com. Anywhere else (localhost, a *.workers.dev preview) the box is left out.
   · If it can't load (an ad blocker, a strict network) the form still tries to send, and falls back to the
     visitor's own email app when Formspree says no. A message is never stuck behind the box. */

const SITE_KEY = "6LdZtBouAAAAAOg51LLcC_6tTyClb6h255AvaIp2";
const API = "https://www.google.com/recaptcha/api.js?onload=rivaCaptchaReady&render=explicit";
export const used = /(^|\.)rivacomputech\.com$/.test(location.hostname);

let api;
function load() {
  return api ||= window.grecaptcha?.render ? Promise.resolve(window.grecaptcha) : new Promise((ok, no) => {      // it may have arrived after the limit below
    const s = document.createElement("script");
    const fail = why => { api = null; s.remove(); no(new Error(why)); };
    window.rivaCaptchaReady = () => ok(window.grecaptcha);
    s.src = API; s.async = true; s.onerror = () => fail("blocked");
    document.head.append(s);
    setTimeout(() => window.grecaptcha?.render || fail("too slow"), 12000);
  });
}

/** Puts the box inside `host`. The small version is used when `host` is narrower than
    `full` pixels. Resolves to {token(), reset(), redraw()}, or to null when it can't be used. Never rejects. */
export async function mount(host, dark = () => false, full = 304) {
  if (!used) return null;
  host.hidden = false;
  try {
    const g = await load();
    let id = null, works = true;
    const draw = () => {
      const el = document.createElement("div");      // reCAPTCHA won't draw twice in the same element
      host.replaceChildren(el);
      id = g.render(el, { sitekey: SITE_KEY, theme: dark() ? "dark" : "light", size: host.clientWidth < full ? "compact" : "normal",
        "error-callback": () => { works = false; host.hidden = true; } });
    };
    draw();
    return {
      get works() { return works; },
      token: () => { try { return g.getResponse(id); } catch { return ""; } },
      reset: () => { try { g.reset(id); } catch {} },
      redraw: draw
    };
  } catch { host.replaceChildren(); host.hidden = true; return null; }
}
