/* Nanonetes Stroop demo — a real 24-trial block, entirely client-side.
   Respond to the INK colour. Keys R/G/B/Y or the four panel buttons.
   Reports mean RT per condition and the classic Stroop cost. */
(function () {
  "use strict";

  var COLORS = [
    { name: "red",    key: "r" },
    { name: "green",  key: "g" },
    { name: "blue",   key: "b" },
    { name: "yellow", key: "y" }
  ];
  var N_TRIALS = 24;
  var FIXATION_MIN = 550, FIXATION_JITTER = 350;
  var RESPONSE_TIMEOUT = 4000;
  var SPARK_CAP = 1500;

  var el = function (id) { return document.getElementById(id); };
  var stateIdle = el("state-idle"), stateTrial = el("state-trial"),
      stateSummary = el("state-summary"), fixation = el("fixation"),
      stimulus = el("stimulus"), trialCount = el("trial-count"),
      rtNow = el("rt-now"), accNow = el("acc-now"), spark = el("spark"),
      liveStatus = el("live-status"), responseRow = el("response-row");

  var trials = [], results = [], index = 0, armed = false, t0 = 0;
  var timers = [], sparkCells = [];

  function later(fn, ms) { var t = setTimeout(fn, ms); timers.push(t); return t; }
  function clearTimers() { timers.forEach(clearTimeout); timers = []; }

  function makeBlock() {
    var block = [];
    for (var i = 0; i < N_TRIALS / 2; i++) {
      var word = COLORS[Math.floor(Math.random() * 4)];
      block.push({ word: word, ink: word, congruent: true });            // congruent
      var ink = COLORS[Math.floor(Math.random() * 4)];
      while (ink === word) ink = COLORS[Math.floor(Math.random() * 4)];
      block.push({ word: word, ink: ink, congruent: false });            // incongruent
    }
    for (var j = block.length - 1; j > 0; j--) {                          // Fisher–Yates
      var k = Math.floor(Math.random() * (j + 1));
      var tmp = block[j]; block[j] = block[k]; block[k] = tmp;
    }
    return block;
  }

  function setState(name) {
    stateIdle.hidden = name !== "idle";
    stateTrial.hidden = name !== "trial";
    stateSummary.hidden = name !== "summary";
    Array.prototype.forEach.call(responseRow.children, function (b) {
      b.disabled = name !== "trial";
    });
  }

  function buildSpark() {
    spark.innerHTML = "";
    sparkCells = [];
    for (var i = 0; i < N_TRIALS; i++) {
      var cell = document.createElement("i");
      spark.appendChild(cell);
      sparkCells.push(cell);
    }
  }

  function accText() {
    var ok = results.filter(function (r) { return r.correct; }).length;
    return ok + "/" + results.length;
  }

  function start() {
    clearTimers();
    trials = makeBlock();
    results = [];
    index = 0;
    buildSpark();
    rtNow.textContent = "—";
    accNow.textContent = "—";
    setState("trial");
    liveStatus.textContent = "Stroop block started. Respond to the ink colour.";
    nextTrial();
  }

  function nextTrial() {
    if (index >= trials.length) { finish(); return; }
    var t = trials[index];
    trialCount.textContent = "Trial " + (index + 1) + " / " + N_TRIALS;
    el("pprogress").style.width = (index / N_TRIALS) * 100 + "%";
    stimulus.textContent = "";
    fixation.hidden = false;
    armed = false;
    later(function () {
      fixation.hidden = true;
      stimulus.textContent = t.word.name.toUpperCase();
      stimulus.className = "stimulus ink-" + t.ink.name;
      t0 = performance.now();
      armed = true;
      later(function () {
        if (armed) record(null); // missed
      }, RESPONSE_TIMEOUT);
    }, FIXATION_MIN + Math.random() * FIXATION_JITTER);
  }

  function record(inkName) {
    if (!armed) return;
    armed = false;
    var t = trials[index];
    var rt = inkName === null ? null : Math.round(performance.now() - t0);
    var correct = inkName !== null && inkName === t.ink.name;
    results.push({ rt: rt, correct: correct, congruent: t.congruent, ink: t.ink.name });

    rtNow.textContent = rt === null ? "miss" : rt + " ms";
    accNow.textContent = accText();
    drawSparkCell(index, rt, correct, t.ink.name);
    liveStatus.textContent = correct ? "Correct." : rt === null ? "Missed." : "Wrong — that was " + t.ink.name + ".";

    // pad feedback: quick outline pulse on the key you pressed
    if (inkName !== null) {
      var pad = responseRow.querySelector('[data-ink="' + inkName + '"]');
      if (pad) {
        var cls = correct ? "flash-ok" : "flash-err";
        pad.classList.remove("flash-ok", "flash-err");
        void pad.offsetWidth;
        pad.classList.add(cls);
        setTimeout(function () { pad.classList.remove(cls); }, 220);
      }
    }

    index++;
    later(nextTrial, 230);
  }

  function drawSparkCell(i, rt, correct, ink) {
    var cell = sparkCells[i];
    if (!correct) { cell.className = "miss"; return; }
    var h = Math.max(8, Math.min(100, Math.round((rt / SPARK_CAP) * 100)));
    cell.style.height = h + "%";
    cell.style.background = getComputedStyle(document.documentElement)
      .getPropertyValue("--stim-" + ink).trim() || "rgba(245,245,241,.75)";
    cell.title = rt + " ms";
  }

  function mean(list) {
    return list.length ? list.reduce(function (a, b) { return a + b; }, 0) / list.length : null;
  }

  function finish() {
    setState("summary");
    trialCount.textContent = N_TRIALS + " trials";
    el("pprogress").style.width = "100%";
    var conRt = results.filter(function (r) { return r.correct && r.congruent; }).map(function (r) { return r.rt; });
    var incRt = results.filter(function (r) { return r.correct && !r.congruent; }).map(function (r) { return r.rt; });
    var mCon = mean(conRt), mInc = mean(incRt);
    var nOk = results.filter(function (r) { return r.correct; }).length;

    el("sum-con").textContent = mCon === null ? "—" : Math.round(mCon) + " ms";
    el("sum-inc").textContent = mInc === null ? "—" : Math.round(mInc) + " ms";
    el("sum-acc").textContent = nOk + "/" + results.length;

    var cost = (mCon !== null && mInc !== null) ? Math.round(mInc - mCon) : null;
    el("cost-value").textContent = cost === null ? "—"
      : (cost >= 0 ? "+" : "−") + Math.abs(cost) + " ms";

    el("sum-note").textContent = cost === null
      ? "Not enough correct trials to score — try another block."
      : "Incongruent words cost you " + Math.abs(cost) + " ms of extra time" +
        (cost >= 0 ? " — the classic Stroop effect." : " — a reversed effect; happens.");

    liveStatus.textContent = "Block complete. " + el("sum-note").textContent;
  }

  // ---- input ----

  el("start-btn").addEventListener("click", start);
  el("again-btn").addEventListener("click", start);

  Array.prototype.forEach.call(responseRow.children, function (b) {
    b.addEventListener("click", function () { record(b.getAttribute("data-ink")); });
  });

  document.addEventListener("keydown", function (e) {
    if (e.repeat || e.metaKey || e.ctrlKey || e.altKey) return;
    var key = e.key.toLowerCase();
    if (armed && key.length === 1) {
      for (var i = 0; i < COLORS.length; i++) {
        if (COLORS[i].key === key) { record(COLORS[i].name); return; }
      }
    }
    if (key === "enter" && !stateIdle.hidden) {
      var r = el("demo").getBoundingClientRect();
      if (r.bottom > 0 && r.top < window.innerHeight) { e.preventDefault(); start(); }
    }
  });

  // The hero CTA scrolls here — hand it the focus so Enter starts the block.
  var cta = el("cta-demo");
  if (cta) cta.addEventListener("click", function () {
    setTimeout(function () { el("start-btn").focus({ preventScroll: true }); }, 450);
  });
})();
