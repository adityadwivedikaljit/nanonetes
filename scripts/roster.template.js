/* Template for public/assets/brand/roster.js — rendered by scripts/sync-manifest.mjs. */
(function () {
  "use strict";
  var ROSTER = __ROSTER_ARRAY__;
  var list = document.getElementById("roster-list");
  if (!list) return;
  ROSTER.forEach(function (t) {
    var li = document.createElement("li");
    var a = document.createElement("a");
    a.href = "https://" + t.sub + ".nanonetes.com";
    var top = document.createElement("span");
    top.className = "r-top";
    var name = document.createElement("span");
    name.className = "r-name";
    name.textContent = t.name;
    var url = document.createElement("span");
    url.className = "r-url";
    url.textContent = t.sub + ".nanonetes.com";
    top.appendChild(name);
    top.appendChild(url);
    var sub = document.createElement("span");
    sub.className = "r-sub";
    sub.textContent = t.tagline + " — " + t.specialty;
    a.appendChild(top);
    a.appendChild(sub);
    li.appendChild(a);
    list.appendChild(li);
  });
})();
