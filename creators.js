/* Creators & Friends: content-type filter (vanilla JS, no dependencies) */
(function () {
  var pills = Array.prototype.slice.call(document.querySelectorAll(".cf-pill"));
  var lanes = Array.prototype.slice.call(document.querySelectorAll(".cf-lane"));
  var status = document.getElementById("cf-status");
  if (!pills.length || !lanes.length) return;

  var labels = {};
  pills.forEach(function (p) { labels[p.getAttribute("data-filter")] = p.childNodes[0].nodeValue.trim(); });
  var valid = pills.map(function (p) { return p.getAttribute("data-filter"); });

  function apply(filter, updateHash) {
    if (valid.indexOf(filter) === -1) filter = "all";
    var shown = 0, laneCount = 0;
    lanes.forEach(function (lane) {
      var match = filter === "all" || lane.getAttribute("data-lane") === filter;
      lane.hidden = !match;
      if (match) {
        laneCount++;
        shown += lane.querySelectorAll(".creator-card").length;
      }
    });
    pills.forEach(function (p) {
      p.setAttribute("aria-pressed", p.getAttribute("data-filter") === filter ? "true" : "false");
    });
    if (status) {
      status.textContent = filter === "all"
        ? "Showing all " + shown + " creator relationships across " + laneCount + " content types."
        : "Showing " + shown + " creator " + (shown === 1 ? "relationship" : "relationships") + " in " + labels[filter] + ".";
    }
    if (updateHash && window.history && history.replaceState) {
      history.replaceState(null, "", filter === "all" ? location.pathname + location.search : "#lane-" + filter);
    }
  }

  pills.forEach(function (p) {
    p.addEventListener("click", function () { apply(p.getAttribute("data-filter"), true); });
  });

  function fromHash() {
    var h = (location.hash || "").replace(/^#/, "");
    var m = h.match(/^lane-([a-z]+)$/);
    if (m && valid.indexOf(m[1]) !== -1) {
      apply(m[1], false);
      var target = document.getElementById(h);
      if (target) target.scrollIntoView();
    } else {
      apply("all", false);
    }
  }
  window.addEventListener("hashchange", fromHash);
  fromHash();
})();