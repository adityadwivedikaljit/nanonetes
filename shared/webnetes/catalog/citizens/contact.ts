// shared/webnetes/catalog/citizens/contact.ts — the quiet form — the booking contact band

import { esc, foot, mdLinks, spine, unesc, unmdLinks } from "../spine.ts";
import { WebnetesError } from "../../errors.ts";
import type { CitizenDef, PropSpec } from "../types.ts";

/**
 * The submit path, in the visitor's browser.
 *
 * Matches the Wix submission loop the workstream was given: the form posts to
 * the edge, the edge stores the entry in the form's own submissions table and
 * returns ok, and the visitor sees a success state — not a raw JSON response.
 * A failure keeps the fields filled, re-enables the button, and says honestly
 * that the message did not reach us (with the WhatsApp fallback that already
 * rides the band).
 *
 * The spam guard has two halves: a honeypot field the browser hides from
 * people but bots fill, and an elapsed-time signal (a form sent in under a
 * second was not typed by a person). The server enforces both again, so a
 * crafted POST cannot bypass the client. A trapped submission still shows the
 * ordinary thank-you: the bot learns nothing.
 *
 * Static bytes on purpose — no prop feeds the script, so the citizen's
 * render → extract → render byte law survives untouched.
 */
const FORM_SCRIPT = `<script data-nn-contact>(function(){
  function trim(v){ return String(v == null ? "" : v).replace(/^\\s+|\\s+$/g, ""); }
  function siteKey(){
    var m = location.pathname.match(/^\\/site\\/([a-z0-9~-]+)/i);
    if (m) return m[1].toLowerCase();
    var host = location.hostname.toLowerCase(), suffix = ".nanonetes.com";
    if (host.length > suffix.length && host.slice(-suffix.length) === suffix) return host.slice(0, -suffix.length);
    return "nanonetes";
  }
  var forms = document.querySelectorAll("form.book-form");
  for (var i = 0; i < forms.length; i++) (function(form){
    var openedAt = Date.now();
    var status = form.querySelector(".form-status");
    var button = form.querySelector(".form-submit");
    var trap = form.querySelector(".form-trap");
    function show(message, isError){
      if (!status) return;
      status.hidden = false;
      status.textContent = message;
      status.className = "form-status " + (isError ? "is-error" : "is-sent");
    }
    function fail(message){
      if (button) button.disabled = false;
      show(message, true);
    }
    function field(name){
      var el = form.querySelector("[name=" + name + "]");
      return el ? trim(el.value) : "";
    }
    form.addEventListener("submit", function(ev){
      ev.preventDefault();
      var firstName = field("firstName");
      var lastName = field("lastName");
      var email = field("email");
      var message = field("message");
      var honey = trap ? trim(trap.value) : "";
      if (honey) {
        form.reset();
        show("Thank you — your message is received.", false);
        return;
      }
      if (!firstName) return fail("Please add your first name.");
      if (!/^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$/.test(email)) return fail("Please add an email address we can reply to.");
      if (message.length < 2) return fail("Please write a message.");
      if (button) button.disabled = true;
      show("Sending…", false);
      fetch("/api/forms/contact/submissions", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          firstName: firstName,
          lastName: lastName,
          email: email,
          message: message,
          website: honey,
          elapsedMs: Date.now() - openedAt,
          site: siteKey()
        })
      }).then(function(res){
        return res.json().catch(function(){ return {}; }).then(function(body){ return { ok: res.ok, body: body || {} }; });
      }).then(function(result){
        if (result.ok && result.body.ok) {
          form.reset();
          if (button) button.disabled = false;
          show("Thank you — your message is received. We reply the same day.", false);
        } else {
          fail(result.body.error || "Something went wrong — please try again, or write to us on WhatsApp.");
        }
      }).catch(function(){
        fail("The message could not reach us — please try again, or write to us on WhatsApp.");
      });
    });
  })(forms[i]);
})();</script>`;

const contactSpecs: PropSpec[] = [
  {
    name: "heading",
    tier: "recommended",
    type: "text",
    label: "Band title",
    description: "The band's title above the booking form.",
  },
  {
    name: "note",
    tier: "recommended",
    type: "longtext",
    label: "Intro note",
    description: "The one-line promise under the title — what writing in earns the visitor.",
  },
  {
    name: "cta",
    tier: "recommended",
    type: "text",
    label: "Button text",
    description: "The submit button's text — the words the visitor presses to send the form.",
  },
  {
    name: "whatsapp",
    tier: "recommended",
    type: "text",
    label: "WhatsApp digits",
    description: "The number the WhatsApp link dials — digits only.",
  },
  {
    name: "fieldStyle",
    tier: "advanced",
    type: "enum",
    label: "Field style",
    options: ["boxed", "underline"],
    law: "laws-over-taste",
    description:
      "How the fields draw — a boxed outline the eye can rest on (the default), or the quiet underline for bands that want to disappear.",
  },
];
export interface ContactProps {
  readonly heading: string;
  readonly note: string;
  readonly cta: string;
  readonly whatsapp: string;
  readonly fieldStyle?: string;
}

export const contact: CitizenDef = {
  kind: "contact",
  name: "Contact Form",
  category: "Forms",
  variants: ["form"],
  propSpecs: contactSpecs,
  defaults: () => ({
    heading: "Say hello",
    note: "Write two lines — the reply comes the same day.",
    cta: "Say hello",
    whatsapp: "919876543210",
  }),
  render: (p, v) => {
    if (v !== undefined && v !== "form") {
      throw new WebnetesError(`citizen "contact": unknown variant "${v}" (known: "form")`);
    }
    // the single boundary cast: the registry stores CitizenProps; the citizen's own
    // shape is ContactProps (see the interface above) — defaults() guarantees it at registration
    const d = p as unknown as ContactProps;
    const box = d.fieldStyle === "underline" ? "is-underline" : "is-boxed";
    return spine(
      "contact",
      `.nn-contact {
  & .book-form {
    position: relative;
    display: grid;
    gap: 16px;
    max-width: 520px;
    margin-top: 24px;
    & .form-label { font-family: var(--label, system-ui, sans-serif); font-size: .72rem; letter-spacing: .18em; text-transform: uppercase; color: var(--soft, rgba(0,0,0,.55)); transition: color .2s; }
    & .form-field { width: 100%; margin-top: 6px; font: inherit; color: inherit; background: transparent; transition: border-color .25s; }
    /* both variants live in the sheet, the ELEMENT carries the choice — a
       per-instance style must never fight another instance's block */
    & .form-field.is-boxed { border: 1px solid var(--line, rgba(0,0,0,.2)); border-radius: 6px; padding: 10px 12px; background: color-mix(in srgb, var(--paper, #fff) 60%, transparent); }
    & .form-field.is-underline { border: none; border-bottom: 1px solid var(--line, rgba(0,0,0,.2)); border-radius: 0; padding: 10px 2px; }
    & .form-field.is-textarea { min-height: 108px; resize: vertical; line-height: 1.5; }
    & .form-field:focus { outline: none; border-color: var(--accent, currentColor); box-shadow: 0 1px 0 var(--accent, currentColor); }
    /* a real :has: the label above the focused field takes the accent */
    & .form-label:has(+ .form-field:focus) { color: var(--accent, currentColor); }
    /* the honeypot is for bots, not people: out of the flow and out of sight */
    & .form-trap { position: absolute; inline-size: 1px; block-size: 1px; padding: 0; margin: -1px; overflow: hidden; clip-path: inset(50%); white-space: nowrap; border: 0; }
    & .form-status { margin: 0; font-size: .95rem; color: var(--soft, rgba(0,0,0,.6)); }
    & .form-status.is-error { color: var(--danger, #b3261e); }
    & .form-status.is-sent { color: var(--accent, currentColor); }
    & .form-submit { justify-self: start; margin-top: 4px; padding: 12px 28px; font: inherit; font-size: 15px; color: var(--paper, #fff); background: var(--accent, #333); border: 1px solid var(--accent, currentColor); border-radius: 100px; cursor: pointer; }
    & .form-submit:disabled { opacity: .6; cursor: progress; }
  }
  & .book-alt { color: var(--soft, rgba(0,0,0,.55)); font-size: .95rem; }
}`,
    ) +
      `\n  <h2 class="band-title">${esc(d.heading)}</h2>\n    <p>${
        mdLinks(esc(d.note))
      }</p>\n    <form class="book-form" novalidate>\n      <label class="form-label" for="nn-contact-first">First name</label>\n      <input class="form-field ${box}" id="nn-contact-first" name="firstName" type="text" autocomplete="given-name" aria-describedby="nn-contact-status" required>\n      <label class="form-label" for="nn-contact-last">Last name</label>\n      <input class="form-field ${box}" id="nn-contact-last" name="lastName" type="text" autocomplete="family-name" aria-describedby="nn-contact-status">\n      <label class="form-label" for="nn-contact-email">Email</label>\n      <input class="form-field ${box}" id="nn-contact-email" name="email" type="email" autocomplete="email" aria-describedby="nn-contact-status" required>\n      <label class="form-label" for="nn-contact-message">Message</label>\n      <textarea class="form-field is-textarea ${box}" id="nn-contact-message" name="message" rows="4" aria-describedby="nn-contact-status" required></textarea>\n      <span class="form-trap" aria-hidden="true"><label for="nn-contact-website">Website</label><input id="nn-contact-website" name="website" type="text" tabindex="-1" autocomplete="off"></span>\n      <output class="form-status" id="nn-contact-status" role="status" aria-live="polite" hidden></output>\n      <button class="form-submit" type="submit">${
        esc(d.cta)
      }</button>\n    </form>\n${FORM_SCRIPT}\n    <p class="book-alt">Prefer to write directly? <a href="https://wa.me/${
        esc(d.whatsapp)
      }">WhatsApp us</a>.</p>\n${foot("contact")}`;
  },
  extract: (html) => {
    if (!html.includes('class="book-form"')) {
      throw new WebnetesError(
        `citizen "contact" extract: the class="book-form" anchor is missing — this markup is not this citizen's render`,
      );
    }
    return ({
      heading: unesc(html.match(/<h2 class="band-title">([^<]*)<\/h2>/)?.[1] ?? ""),
      note: unesc(unmdLinks(html.match(/<\/h2>\s*<p>([\s\S]*?)<\/p>/)?.[1] ?? "")),
      cta: unesc(html.match(/<button class="form-submit"[^>]*>([^<]+)<\/button>/)?.[1] ?? ""),
      whatsapp: html.match(/https:\/\/wa\.me\/(\d+)/)?.[1] ?? "",
      fieldStyle: html.match(/class="form-field is-(\w+)"/)?.[1] === "underline"
        ? "underline"
        : undefined,
    });
  },
};
