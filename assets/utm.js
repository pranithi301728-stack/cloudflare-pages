// Carries Pinterest UTM parameters from the landing page URL onto Payhip links.
// Pages load site-config.json asynchronously and rewrite Payhip hrefs after that,
// so this script re-applies whenever links change. It only sets a parameter when
// the link does not already have it, so running it repeatedly is safe.
(function () {
  var UTM_KEYS = ["utm_source", "utm_medium", "utm_campaign", "utm_content", "utm_term"];

  function incomingUtm() {
    var params = new URLSearchParams(window.location.search);
    var out = {};
    UTM_KEYS.forEach(function (key) {
      if (params.has(key)) out[key] = params.get(key);
    });
    return out;
  }

  function applyUtm() {
    var utm = incomingUtm();
    if (!Object.keys(utm).length) return;

    document.querySelectorAll('a[href*="payhip.com"]').forEach(function (link) {
      var current = link.getAttribute("href");
      try {
        var url = new URL(current);
        Object.keys(utm).forEach(function (key) {
          if (!url.searchParams.has(key)) url.searchParams.set(key, utm[key]);
        });
        var next = url.toString();
        if (next !== current) link.setAttribute("href", next);
      } catch (_) {
        /* Not a valid URL: leave the link alone. */
      }
    });
  }

  window.SheetcraftUTM = { apply: applyUtm };

  var timer = null;
  function scheduleApply() {
    clearTimeout(timer);
    timer = setTimeout(applyUtm, 50);
  }

  function start() {
    applyUtm();
    new MutationObserver(scheduleApply).observe(document.body, {
      childList: true,
      subtree: true,
      attributes: true,
      attributeFilter: ["href"],
    });
    window.addEventListener("load", applyUtm);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", start);
  } else {
    start();
  }
})();
