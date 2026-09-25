/*
 * NN_CONTACT runtime — test-contact layer (directive item 23).
 * Inlined verbatim into every therapist site by
 * scripts/inject-contact-layer.mjs, immediately after a per-site
 * `window.NN_CONTACT = {…}` config stamped from roster/contact-test.json.
 *
 * OFF (default): one guard statement, then nothing — no listeners, no
 * rewrites; every href stays byte-identical to the authored markup.
 * ON: every booking channel — static anchors, late-added anchors,
 * click-time compositions, and window.open flows — is redirected to the
 * test contacts. Test contacts never appear in visible copy.
 */
(function () {
  "use strict";
  var C = window.NN_CONTACT;
  if (!C || !C.testMode) return;

  var WA = /^(?:https?:)?\/\/wa\.me\/([^\s?#'"]*)([?#][^\s]*)?$/i;

  function rewrite(href) {
    if (!href || typeof href !== "string") return null;
    var m = href.match(WA);
    if (m) return "https://wa.me/" + C.whatsapp + (m[2] || "");
    if (/^tel:/i.test(href)) {
      return "tel:" + C.tel + (href.indexOf("?") > -1 ? href.slice(href.indexOf("?")) : "");
    }
    if (/^mailto:/i.test(href)) {
      return "mailto:" + C.mailto + (href.indexOf("?") > -1 ? href.slice(href.indexOf("?")) : "");
    }
    return null;
  }
  C.rewrite = rewrite; // exposed for the e2e probe only

  function rewriteAnchor(a) {
    var next = rewrite(a.getAttribute("href"));
    if (next) a.setAttribute("href", next);
  }

  function sweep(root) {
    if (!root || !root.querySelectorAll) return;
    var anchors = root.querySelectorAll("a[href]");
    for (var i = 0; i < anchors.length; i++) rewriteAnchor(anchors[i]);
  }

  // Channel 1 — anchors present at load.
  sweep(document);

  // Channel 2 — anchors added later (view switches, injected panels).
  new MutationObserver(function (muts) {
    for (var i = 0; i < muts.length; i++) {
      var added = muts[i].addedNodes;
      for (var j = 0; j < added.length; j++) {
        var n = added[j];
        if (n.nodeType !== 1) continue;
        if (n.tagName === "A") rewriteAnchor(n);
        else sweep(n);
      }
    }
  }).observe(document.documentElement, { childList: true, subtree: true });

  // Channel 3 — hrefs composed microseconds before the click lands.
  document.addEventListener("click", function (e) {
    var t = e.target;
    var a = t && t.closest ? t.closest("a[href]") : null;
    if (a) rewriteAnchor(a);
  }, true);

  // Channel 4 — window.open("https://wa.me/…") flows: 13 sites compose
  // booking messages in JS. Everything else passes through untouched.
  var open = window.open;
  window.open = function (url) {
    var next = rewrite(typeof url === "string" ? url : String(url == null ? "" : url));
    return open.call(window, next != null ? next : url, arguments[1], arguments[2], arguments[3]);
  };

  document.documentElement.setAttribute("data-nn-contact-test", "on");
  console.info("[NN_CONTACT] test mode ON — booking links → " + C.tel + " / " + C.mailto);
})();
