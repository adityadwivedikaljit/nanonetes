/* Nanonetes battery engine.
   Precise stimulus timing (performance.now + rAF), unified keyboard/pointer
   input, per-trial logging, metric computation (mean/SD RT, accuracy, d'),
   CSV export, and local run history — all client-side, nothing uploaded.
   Region names resolve against /assets/brain/regions.json (Mai et al. nomenclature). */

export const REGIONS_URL = "/assets/brain/data/region-chips.json";
let regionIndex = null;
async function regions() {
  if (!regionIndex) {
    regionIndex = await fetch(REGIONS_URL).then((r) => r.json());
  }
  return regionIndex;
}

/* ---------- registry ---------- */

export const TESTS = {
  stroop:        { mod: "/platform/run/mod/stroop.js",        group: "Attention & cognitive control" },
  flanker:       { mod: "/platform/run/mod/flanker.js",       group: "Attention & cognitive control" },
  gonogo:        { mod: "/platform/run/mod/gonogo.js",        group: "Attention & cognitive control" },
  stopsignal:    { mod: "/platform/run/mod/stopsignal.js",    group: "Attention & cognitive control" },
  switching:     { mod: "/platform/run/mod/switching.js",     group: "Attention & cognitive control" },
  nback:         { mod: "/platform/run/mod/nback.js",         group: "Working memory & speed" },
  digitspan:     { mod: "/platform/run/mod/digitspan.js",     group: "Working memory & speed" },
  corsi:         { mod: "/platform/run/mod/corsi.js",         group: "Working memory & speed" },
  rt:            { mod: "/platform/run/mod/rt.js",            group: "Working memory & speed" },
  sdmt:          { mod: "/platform/run/mod/sdmt.js",          group: "Working memory & speed" },
  priming:       { mod: "/platform/run/mod/priming.js",       group: "Memory & adaptation" },
  oddball:       { mod: "/platform/run/mod/oddball.js",       group: "Attention & cognitive control" },
  reward:        { mod: "/platform/run/mod/reward.js",        group: "Decision-making & risk" },
  estroop:       { mod: "/platform/run/mod/estroop.js",       group: "Attention & cognitive control" },
  mrotation:     { mod: "/platform/run/mod/mrotation.js",     group: "Working memory & speed" },
  antisaccade:   { mod: "/platform/run/mod/antisaccade.js",   group: "Attention & cognitive control" },
  cpt:           { mod: "/platform/run/mod/cpt.js",           group: "Attention & cognitive control" },
  arithmetic:    { mod: "/platform/run/mod/arithmetic.js",    group: "Working memory & speed" },
  wcst:          { mod: "/platform/run/mod/wcst.js",          group: "Attention & cognitive control" },
  cyberball:     { mod: "/platform/run/mod/cyberball.js",     group: "Decision-making & risk" },
  tol:           { mod: "/platform/run/mod/tol.js",           group: "Working memory & speed" },
  ravens:        { mod: "/platform/run/mod/ravens.js",        group: "Working memory & speed" },
  semdecide:     { mod: "/platform/run/mod/semdecide.js",     group: "Language & semantics" },
  vsearch:       { mod: "/platform/run/mod/vsearch.js",       group: "Attention & cognitive control" },
  ant:           { mod: "/platform/run/mod/ant.js",           group: "Attention & cognitive control" },
  rhyme:         { mod: "/platform/run/mod/rhyme.js",         group: "Language & semantics" },
  crev:          { mod: "/platform/run/mod/crev.js",          group: "Working memory & speed" },
  mdot:          { mod: "/platform/run/mod/mdot.js",          group: "Attention & cognitive control" },
  igt:           { mod: "/platform/run/mod/igt.js",           group: "Decision-making & risk" },
  ddt:           { mod: "/platform/run/mod/ddt.js",           group: "Decision-making & risk" },
  bart:          { mod: "/platform/run/mod/bart.js",          group: "Decision-making & risk" },
  iat:           { mod: "/platform/run/mod/iat.js",           group: "Decision-making & risk" },
  phq9:          { mod: "/platform/run/mod/phq9.js",          group: "Self-report scales" },
  gad7:          { mod: "/platform/run/mod/gad7.js",          group: "Self-report scales" },
  pss10:         { mod: "/platform/run/mod/pss10.js",         group: "Self-report scales" },
  who5:          { mod: "/platform/run/mod/who5.js",          group: "Self-report scales" },
  stai6:         { mod: "/platform/run/mod/stai6.js",         group: "Self-report scales" },
  trailmaking:   { mod: "/platform/run/mod/trailmaking.js",   group: "Attention & cognitive control" },
  dass21:        { mod: "/platform/run/mod/dass21.js",        group: "Self-report scales" },
  k10:           { mod: "/platform/run/mod/k10.js",            group: "Self-report scales" },
  audit:         { mod: "/platform/run/mod/audit.js",           group: "Self-report scales" },
  sart:          { mod: "/platform/run/mod/sart.js",             group: "Attention & cognitive control" },
  simon:         { mod: "/platform/run/mod/simon.js",             group: "Attention & cognitive control" },
  swls:          { mod: "/platform/run/mod/swls.js",               group: "Self-report scales" },
  isi:           { mod: "/platform/run/mod/isi.js",                 group: "Self-report scales" },
  grit:          { mod: "/platform/run/mod/grit.js",                 group: "Self-report scales" },
  ess:           { mod: "/platform/run/mod/ess.js",                   group: "Self-report scales" },
  aq10:          { mod: "/platform/run/mod/aq10.js",                   group: "Self-report scales" },
  rses:           { mod: "/platform/run/mod/rses.js",               group: "Self-report scales" },
  brs:            { mod: "/platform/run/mod/brs.js",                 group: "Self-report scales" },
  pss4:           { mod: "/platform/run/mod/pss4.js",                 group: "Self-report scales" },
};

/* ---------- tiny DOM + timing helpers ---------- */

export const el = (tag, attrs = {}, ...children) => {
  const node = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) {
    if (k === "class") node.className = v;
    else if (k === "html") node.innerHTML = v; // engine-authored markup only
    else if (k.startsWith("on")) node.addEventListener(k.slice(2), v);
    else if (v !== null && v !== undefined) node.setAttribute(k, v);
  }
  for (const c of children.flat()) {
    // a conditional child (m.hint ? small : null) used to land in the DOM as
    // the literal text "null" under every metric that carried no hint
    if (c === null || c === undefined || c === false) continue;
    node.append(c instanceof Node ? c : document.createTextNode(String(c)));
  }
  return node;
};

export const now = () => performance.now();
export const wait = (ms) => new Promise((r) => setTimeout(r, ms));
export const nextFrame = () => new Promise((r) => requestAnimationFrame(r));

export function shuffled(list) {
  const a = [...list];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

export function mean(xs) { return xs.length ? xs.reduce((a, b) => a + b, 0) / xs.length : null; }
export function sd(xs) {
  if (xs.length < 2) return null;
  const m = mean(xs);
  return Math.sqrt(xs.reduce((a, x) => a + (x - m) ** 2, 0) / (xs.length - 1));
}
export function ms(x) { return x === null || x === undefined ? "—" : Math.round(x) + " ms"; }

/* d' with log-linear correction (Hautus 1995) */
export function zInv(p) {
  const a = [1.24818979, -0.68185363, 2.67823845, 3.2, 1];
  const b = [3.08025124, 2.34224655, 1.73897488, 1];
  const pl = p <= 0 ? 1e-6 : p >= 1 ? 1 - 1e-6 : p;
  const x = pl < 0.5 ? pl : 1 - pl;
  let num = 0, den = 1;
  for (let i = 0; i < 4; i++) { num = (num + a[i]) * x; den = (den + b[i]) * x; }
  const zval = pl < 0.5 ? -(num / den + 0.8) : num / den + 0.8;
  return pl < 0.5 ? -zval : zval;
}

export function dprime(hits, nSignals, fa, nNoise) {
  const pH = (hits + 0.5) / (nSignals + 1);
  const pF = (fa + 0.5) / (nNoise + 1);
  return zInv(pH) - zInv(pF);
}

export function sdtCriterion(hits, nSignals, fa, nNoise) {
  const pH = (hits + 0.5) / (nSignals + 1);
  const pF = (fa + 0.5) / (nNoise + 1);
  return -0.5 * (zInv(pH) + zInv(pF));
}

export function quantile(sorted, q) {
  if (!sorted.length) return null;
  const pos = (sorted.length - 1) * q;
  const base = Math.floor(pos);
  const rest = pos - base;
  return sorted[base + 1] !== undefined
    ? sorted[base] + rest * (sorted[base + 1] - sorted[base])
    : sorted[base];
}

/* Normal survival approximation for two-tailed p from |t| (Abramowitz & Stegun 26.2.17) */
function twoTailedPFromT(tAbs, df) {
  if (!Number.isFinite(tAbs) || df <= 0) return null;
  // Convert Student's t to normal z via Wallace (1959) approximation: accurate to <1e-3 for df >= 3
  const z = Math.sqrt(df * Math.log(1 + (tAbs * tAbs) / df) * (1 - 1 / (4 * df)));
  const p = 0.3275911;
  const a1 = 0.254829592, a2 = -0.284496736, a3 = 1.421413741, a4 = -1.453152027, a5 = 1.061405429;
  const x = z / Math.SQRT2;
  const k = 1 / (1 + p * x);
  const erfc = (((((a5 * k + a4) * k) + a3) * k + a2) * k + a1) * k * Math.exp(-x * x);
  return Math.min(1, Math.max(1e-6, erfc));
}

/* Compute publication-grade psychometric & statistical telemetry from trial-by-trial records */
export function computePublicationTelemetry(id, meta, results) {
  const trials = Array.isArray(results?.trials) ? results.trials : [];
  const runAtIso = new Date().toISOString();
  const nTotal = trials.length;
  if (!nTotal) {
    return { runAtIso, nTotal: 0, hasRT: false, hasAcc: false, summaryMetrics: [], citationText: "" };
  }

  // Extract valid RTs (> 0 and finite)
  const rtTrials = trials.filter((t) => typeof t.rt === "number" && Number.isFinite(t.rt) && t.rt > 0);
  const hasAcc = trials.some((t) => typeof t.correct === "boolean" || typeof t.correct === "number");
  const correctTrials = hasAcc ? trials.filter((t) => Boolean(t.correct)) : [];
  const correctRtTrials = hasAcc ? rtTrials.filter((t) => Boolean(t.correct)) : rtTrials;
  const activeRts = (correctRtTrials.length >= 2 ? correctRtTrials : rtTrials).map((t) => t.rt);
  const sortedRts = [...activeRts].sort((a, b) => a - b);

  const mRt = mean(activeRts);
  const sdRt = sd(activeRts);
  const semRt = mRt !== null && sdRt !== null && activeRts.length > 1 ? sdRt / Math.sqrt(activeRts.length) : null;
  const ciHalf = semRt !== null ? 1.96 * semRt : null;
  const medRt = quantile(sortedRts, 0.5);
  const q25 = quantile(sortedRts, 0.25);
  const q75 = quantile(sortedRts, 0.75);
  const iqrRt = q25 !== null && q75 !== null ? q75 - q25 : null;
  const cvRt = mRt && sdRt ? sdRt / mRt : null;

  // Outlier-trimmed Mean RT (|z| < 2.5, Ratcliff 1993)
  let trimmedMeanRt = mRt;
  let nOutliers = 0;
  if (mRt !== null && sdRt && sdRt > 0) {
    const kept = activeRts.filter((x) => Math.abs((x - mRt) / sdRt) < 2.5);
    nOutliers = activeRts.length - kept.length;
    if (kept.length) trimmedMeanRt = mean(kept);
  }

  // Accuracy, Commission & Omission Errors, IES (Townsend & Ashby 1978), RCS (Woltz & Was 2006)
  let accProp = null, commissionRate = null, omissionRate = null, ies = null, rcs = null, dPrimeVal = null, critC = null;
  if (hasAcc) {
    accProp = correctTrials.length / nTotal;
    const omissions = trials.filter((t) => !t.correct && (t.rt === null || t.rt === undefined || t.choice === "timeout" || t.resp === null || t.key === null)).length;
    const commissions = nTotal - correctTrials.length - omissions;
    omissionRate = omissions / nTotal;
    commissionRate = Math.max(0, commissions) / nTotal;
    if (mRt !== null && accProp > 0) {
      ies = mRt / accProp;
    }
    const totalRtSec = rtTrials.reduce((s, t) => s + t.rt, 0) / 1000;
    if (totalRtSec > 0) {
      rcs = correctTrials.length / totalRtSec;
    }
    // Signal Detection d' and c if go/nogo or target/lure or congruent/incongruent trials exist
    const condKey = ["condition", "congruent", "congruency", "cond", "type", "trialType", "target"].find((k) => trials.some((t) => t[k] !== undefined));
    if (condKey) {
      const levels = [...new Set(trials.map((t) => String(t[condKey])).filter(Boolean))];
      if (levels.length === 2) {
        const sigTrials = trials.filter((t) => String(t[condKey]) === levels[0]);
        const noiseTrials = trials.filter((t) => String(t[condKey]) === levels[1]);
        if (sigTrials.length >= 2 && noiseTrials.length >= 2) {
          const hits = sigTrials.filter((t) => Boolean(t.correct)).length;
          const fa = noiseTrials.filter((t) => !t.correct).length;
          dPrimeVal = dprime(hits, sigTrials.length, fa, noiseTrials.length);
          critC = sdtCriterion(hits, sigTrials.length, fa, noiseTrials.length);
        }
      }
    }
  }

  // Odd-even split-half reliability with Spearman-Brown correction (r_SB)
  let splitHalfRsb = null;
  const seriesForRel = activeRts.length >= 6
    ? activeRts
    : trials.map((t) => Number(t.score ?? t.value ?? t.resp ?? t.rt)).filter((v) => Number.isFinite(v));
  if (seriesForRel.length >= 6) {
    const odd = [], even = [];
    const pairsCount = Math.floor(seriesForRel.length / 2);
    for (let i = 0; i < pairsCount; i++) {
      odd.push(seriesForRel[i * 2]);
      even.push(seriesForRel[i * 2 + 1]);
    }
    const mO = mean(odd), mE = mean(even), sdO = sd(odd), sdE = sd(even);
    if (sdO && sdE && sdO > 0 && sdE > 0) {
      let cov = 0;
      for (let i = 0; i < pairsCount; i++) cov += (odd[i] - mO) * (even[i] - mE);
      cov /= (pairsCount - 1);
      const rHalf = Math.max(-0.99, Math.min(0.99, cov / (sdO * sdE)));
      splitHalfRsb = (2 * rHalf) / (1 + Math.abs(rHalf));
    }
  }

  // Within-run condition contrast (Welch's t, df, p, Cohen's d)
  let contrast = null;
  const condField = ["condition", "congruent", "congruency", "cond", "type", "block"].find((k) =>
    correctRtTrials.some((t) => t[k] !== undefined && t[k] !== null && t[k] !== "")
  );
  if (condField) {
    const groups = new Map();
    for (const t of correctRtTrials) {
      const k = String(t[condField]);
      if (!groups.has(k)) groups.set(k, []);
      groups.get(k).push(t.rt);
    }
    const validGroups = [...groups.entries()].filter(([, arr]) => arr.length >= 2);
    if (validGroups.length >= 2) {
      // Order baseline condition first when canonical pairs exist (con->inc, congruent->incongruent, simple->choice, go->no-go)
      const BASELINE = new Set(["con", "congruent", "simple", "go", "normal", "word", "neutral"]);
      validGroups.sort((a, b) => {
        const aBase = BASELINE.has(a[0].toLowerCase()) ? 0 : 1;
        const bBase = BASELINE.has(b[0].toLowerCase()) ? 0 : 1;
        if (aBase !== bBase) return aBase - bBase;
        return b[1].length - a[1].length;
      });
      const [labelA, rtsA] = validGroups[0];
      const [labelB, rtsB] = validGroups[1];
      const mA = mean(rtsA), mB = mean(rtsB);
      const sA = sd(rtsA) || 0, sB = sd(rtsB) || 0;
      const nA = rtsA.length, nB = rtsB.length;
      const diff = mB - mA;
      const seDiff = Math.sqrt((sA * sA) / nA + (sB * sB) / nB);
      const pooledSd = Math.sqrt(((nA - 1) * sA * sA + (nB - 1) * sB * sB) / Math.max(1, nA + nB - 2));
      const cohenD = pooledSd > 0 ? diff / pooledSd : 0;
      let tStat = 0, df = nA + nB - 2, pVal = 1;
      if (seDiff > 0) {
        tStat = diff / seDiff;
        const num = ((sA * sA) / nA + (sB * sB) / nB) ** 2;
        const den = (((sA * sA) / nA) ** 2) / Math.max(1, nA - 1) + (((sB * sB) / nB) ** 2) / Math.max(1, nB - 1);
        df = den > 0 ? num / den : nA + nB - 2;
        pVal = twoTailedPFromT(Math.abs(tStat), df);
      }
      contrast = { field: condField, labelA, labelB, nA, nB, mA, mB, sA, sB, diff, tStat, df, pVal, cohenD };
    }
  }

  const summaryMetrics = [];
  if (mRt !== null) {
    summaryMetrics.push({
      label: "Mean RT ± SD",
      value: `${mRt.toFixed(1)} ± ${(sdRt ?? 0).toFixed(1)} ms`,
      sub: ciHalf !== null ? `95% CI [${(mRt - ciHalf).toFixed(1)}, ${(mRt + ciHalf).toFixed(1)}] ms (n=${activeRts.length})` : `n=${activeRts.length} valid RT trials`,
    });
  }
  if (medRt !== null) {
    summaryMetrics.push({
      label: "Median RT [IQR]",
      value: `${medRt.toFixed(1)} ms`,
      sub: q25 !== null && q75 !== null ? `IQR ${iqrRt.toFixed(1)} ms [${q25.toFixed(1)}–${q75.toFixed(1)} ms]` : "50th percentile",
    });
  }
  if (trimmedMeanRt !== null && activeRts.length >= 4) {
    summaryMetrics.push({
      label: "Trimmed Mean (|z| < 2.5)",
      value: `${trimmedMeanRt.toFixed(1)} ms`,
      sub: `${nOutliers} outlier trial${nOutliers === 1 ? "" : "s"} excluded · CV = ${cvRt !== null ? (cvRt * 100).toFixed(1) + "%" : "—"}`,
    });
  }
  if (accProp !== null) {
    summaryMetrics.push({
      label: "Accuracy & Error Breakdown",
      value: `${(accProp * 100).toFixed(1)}% (${correctTrials.length}/${nTotal})`,
      sub: `Commission ${(commissionRate * 100).toFixed(1)}% · Omission ${(omissionRate * 100).toFixed(1)}%`,
    });
  }
  if (ies !== null) {
    summaryMetrics.push({
      label: "Inverse Efficiency (IES)",
      value: `${ies.toFixed(1)} ms`,
      sub: rcs !== null ? `Townsend & Ashby (1978) · RCS = ${rcs.toFixed(2)} correct/s` : "Mean RT / P(correct)",
    });
  }
  if (dPrimeVal !== null) {
    summaryMetrics.push({
      label: "Signal Detection (d′ & c)",
      value: `d′ = ${dPrimeVal.toFixed(2)}`,
      sub: `Criterion c = ${critC.toFixed(2)} · Hautus (1995) log-linear`,
    });
  }
  if (splitHalfRsb !== null) {
    summaryMetrics.push({
      label: "Split-Half Reliability (r_SB)",
      value: `r_SB = ${splitHalfRsb.toFixed(2)}`,
      sub: "Odd–even trial correlation (Spearman–Brown corrected)",
    });
  }
  if (contrast) {
    const pStr = contrast.pVal < 0.001 ? "p < .001" : `p = ${contrast.pVal.toFixed(3)}`;
    summaryMetrics.push({
      label: `Contrast (${contrast.labelB} − ${contrast.labelA})`,
      value: `${contrast.diff >= 0 ? "+" : ""}${contrast.diff.toFixed(1)} ms (d = ${contrast.cohenD.toFixed(2)})`,
      sub: `t(${contrast.df.toFixed(1)}) = ${contrast.tStat.toFixed(2)}, ${pStr}`,
    });
  }

  // Enrich trials with trial_index, instrument_id, z_rt, and outlier flag for CSV / BIDS export
  const enrichedTrials = trials.map((t, idx) => {
    const zRt = typeof t.rt === "number" && mRt !== null && sdRt && sdRt > 0
      ? Number(((t.rt - mRt) / sdRt).toFixed(3))
      : null;
    return {
      instrument_id: id,
      trial_index: idx + 1,
      ...t,
      z_rt: zRt,
      outlier_2_5sd: zRt !== null ? Math.abs(zRt) >= 2.5 : false,
    };
  });

  // Build APA / Nature Methods & Results citation paragraph
  const refClean = String(meta?.refs || meta?.name || id).replace(/<[^>]+>/g, "");
  const parts = [
    `Behavioral assessment was administered via the Nanonetes Psychometric Engine (${meta?.name || id}; ${refClean}) using requestAnimationFrame-synchronized monotonic stimulus timing (performance.now()).`,
  ];
  if (mRt !== null) {
    parts.push(
      `Across N = ${nTotal} trials (${activeRts.length} valid RT trials), mean reaction time was M = ${mRt.toFixed(1)} ms (SD = ${(sdRt ?? 0).toFixed(1)} ms, 95% CI [${(mRt - (ciHalf ?? 0)).toFixed(1)}, ${(mRt + (ciHalf ?? 0)).toFixed(1)}] ms; median = ${(medRt ?? mRt).toFixed(1)} ms, IQR = ${(iqrRt ?? 0).toFixed(1)} ms; |z| < 2.5 trimmed M = ${(trimmedMeanRt ?? mRt).toFixed(1)} ms).`
    );
  } else {
    const prim = results?.metrics?.find((m) => m.primary) || results?.metrics?.[0];
    if (prim) {
      parts.push(`Across N = ${nTotal} items, ${prim.label} was ${prim.display ?? prim.value}.`);
    }
  }
  if (accProp !== null) {
    parts.push(
      `Overall accuracy was ${(accProp * 100).toFixed(1)}% (commission error = ${(commissionRate * 100).toFixed(1)}%, omission error = ${(omissionRate * 100).toFixed(1)}%)${ies !== null ? `, yielding an Inverse Efficiency Score of IES = ${ies.toFixed(1)} ms and Rate-Correct Score of RCS = ${(rcs ?? 0).toFixed(2)} correct/s` : ""}${dPrimeVal !== null ? ` (sensitivity d' = ${dPrimeVal.toFixed(2)}, criterion c = ${critC.toFixed(2)})` : ""}.`
    );
  }
  if (contrast) {
    const pStr = contrast.pVal < 0.001 ? "p < .001" : `p = ${contrast.pVal.toFixed(3)}`;
    parts.push(
      `Condition contrast (${contrast.labelB} vs. ${contrast.labelA}) yielded ΔRT = ${contrast.diff.toFixed(1)} ms, Welch's t(${contrast.df.toFixed(1)}) = ${contrast.tStat.toFixed(2)}, ${pStr}, Cohen's d = ${contrast.cohenD.toFixed(2)}.`
    );
  }
  if (splitHalfRsb !== null) {
    parts.push(`Within-block odd–even split-half reliability (Spearman–Brown corrected) was r_SB = ${splitHalfRsb.toFixed(2)}.`);
  }

  const bidsPayload = {
    TaskName: meta?.name || id,
    TaskID: id,
    TaskDescription: meta?.measures || "",
    Instructions: Array.isArray(meta?.brief) ? meta.brief.join(" ") : String(meta?.brief || ""),
    CogAtlasID: `https://nanonetes.com/instruments/${id}/`,
    ReferenceCitation: refClean,
    TimingMethod: "performance.now() + requestAnimationFrame (W3C High Resolution Time Level 2)",
    GeneratedAtUTC: runAtIso,
    EngagedAtlasRegions: meta?.regions || [],
    SummaryMetrics: Object.fromEntries((results?.metrics || []).map((m) => [m.key || m.label, m.value])),
    PsychometricTelemetry: {
      nTrials: nTotal,
      nValidRT: activeRts.length,
      meanRT_ms: mRt !== null ? Number(mRt.toFixed(3)) : null,
      sdRT_ms: sdRt !== null ? Number(sdRt.toFixed(3)) : null,
      semRT_ms: semRt !== null ? Number(semRt.toFixed(3)) : null,
      ci95_ms: ciHalf !== null && mRt !== null ? [Number((mRt - ciHalf).toFixed(3)), Number((mRt + ciHalf).toFixed(3))] : null,
      medianRT_ms: medRt !== null ? Number(medRt.toFixed(3)) : null,
      iqrRT_ms: iqrRt !== null ? Number(iqrRt.toFixed(3)) : null,
      trimmedMeanRT_2_5sd_ms: trimmedMeanRt !== null ? Number(trimmedMeanRt.toFixed(3)) : null,
      nOutliers_2_5sd: nOutliers,
      cvRT: cvRt !== null ? Number(cvRt.toFixed(4)) : null,
      accuracyProportion: accProp !== null ? Number(accProp.toFixed(4)) : null,
      commissionErrorRate: commissionRate !== null ? Number(commissionRate.toFixed(4)) : null,
      omissionErrorRate: omissionRate !== null ? Number(omissionRate.toFixed(4)) : null,
      inverseEfficiencyScore_ms: ies !== null ? Number(ies.toFixed(3)) : null,
      rateCorrectScore_per_s: rcs !== null ? Number(rcs.toFixed(4)) : null,
      dPrime_Hautus1995: dPrimeVal !== null ? Number(dPrimeVal.toFixed(4)) : null,
      criterionC_Hautus1995: critC !== null ? Number(critC.toFixed(4)) : null,
      splitHalfReliability_rSB: splitHalfRsb !== null ? Number(splitHalfRsb.toFixed(4)) : null,
      conditionContrast: contrast,
    },
    APA_Nature_Report: parts.join(" "),
    Trials: enrichedTrials,
  };

  return {
    runAtIso,
    nTotal,
    hasRT: mRt !== null,
    hasAcc,
    summaryMetrics,
    citationText: parts.join(" "),
    enrichedTrials,
    bidsPayload,
  };
}

/* ---------- response capture ---------- */

/* Awaits the first matching keyboard key or a click on one of the given
   buttons. Resolves { key, rt, t } — rt measured from awaitPoint. */
export function awaitChoice({ keys = [], buttons = null, deadline = null, target = null } = {}) {
  const t0 = now();
  return new Promise((resolve) => {
    let done = false;
    const finish = (key) => {
      if (done) return;
      done = true;
      window.removeEventListener("keydown", onKey);
      if (buttons) buttons.forEach((b) => b.removeEventListener("click", onBtn));
      if (timer) clearTimeout(timer);
      resolve({ key, rt: now() - t0 });
    };
    const onKey = (e) => {
      if (e.repeat) return;
      const k = e.key.toLowerCase();
      if (keys.includes(k)) { e.preventDefault(); finish(k); }
    };
    const onBtn = (e) => finish(e.currentTarget.dataset.key);
    let timer = deadline ? setTimeout(() => finish(null), deadline) : null;
    window.addEventListener("keydown", onKey);
    if (buttons) buttons.forEach((b) => b.addEventListener("click", onBtn));
  });
}

export function buttonRow(stage, options) {
  const row = el("div", { class: "choice-row", role: "group" });
  const buttons = options.map((o) => {
    const b = el("button", { class: "choice-btn" + (o.mod ? " " + o.mod : ""), type: "button", "data-key": o.key },
      el("span", { class: "choice-label" }, o.label),
      o.hint ? el("kbd", {}, o.hint) : null);
    row.append(b);
    return b;
  });
  stage.append(row);
  return buttons;
}

/* ---------- metrics + results ---------- */

export function rtMetrics(trials, filter = (t) => t.correct && t.rt != null) {
  const rts = trials.filter(filter).map((t) => t.rt);
  return { mean: mean(rts), sd: sd(rts), n: rts.length };
}

export function condRT(trials, cond, filter = (t) => t.correct && t.rt != null) {
  return rtMetrics(trials.filter((t) => t.cond === cond), filter);
}

const guestHistory = new Map();
export function storeHistory(id, record) {
  if (window.invitedRun) return;
  const uid=window.NN_AUTH?.user?.uid;
  if(!uid){const runs=guestHistory.get(id)||[];guestHistory.set(id,[...runs,{at:Date.now(),...record}].slice(-20));return;}
  const key = "nanonetes-battery-v2-" + uid + '-' + id;
  const hist=readHistory(id);hist.push({ at: Date.now(), ...record });
  try { localStorage.setItem(key, JSON.stringify(hist.slice(-20))); } catch { /* A full device must not prevent the signed-in server save. */ }
  /* C2 seam: pages that sync results to the API listen for "nn-result".
     Firing it here (once per stored run) keeps the engine free of
     network/auth code. A listener absence is the normal case. */
  try { window.dispatchEvent(new CustomEvent("nn-result", { detail: { instrument: id, record: hist[hist.length - 1] } })); } catch (e) {}
  return hist;
}
export function readHistory(id) {
  if (window.invitedRun) return [];
  const uid=window.NN_AUTH?.user?.uid;
  if(!uid)return guestHistory.get(id)||[];
  try{return JSON.parse(localStorage.getItem('nanonetes-battery-v2-'+uid+'-'+id)||'[]');}catch{return [];}
}

export function toCSV(rows) {
  if (!rows.length) return "";
  const cols = Object.keys(rows[0]);
  const esc = (v) => {
    const s = v === null || v === undefined ? "" : String(v);
    return /[",\n]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s;
  };
  return [cols.join(","), ...rows.map((r) => cols.map((c) => esc(r[c])).join(","))].join("\n");
}

/* A module fetch can stall (flaky mobile networks do this) — race it so the
   UI always recovers instead of hanging on a blank brief. */
const importWithTimeout = (url, ms = 8000) =>
  Promise.race([
    import(url),
    new Promise((_, rej) => setTimeout(() => rej(new Error("module load timed out")), ms)),
  ]);

/* ---------- page orchestration ---------- */

const $ = (id) => document.getElementById(id);
const sections = ["choose", "brief", "run", "results"];
/* Show one section, hide the rest.
   The brand stylesheet (nav.js) puts every <section> behind a .reveal
   opacity:0 animation and marks it revealed with .in. Its watcher fires once
   per page, so a section the engine shows LATER — the run stage, the results —
   could keep opacity:0: a blank screen with a live, playable DOM behind it
   (the block itself completed and scored; the user simply saw nothing).
   The engine owns these four sections, so it marks the one it shows as
   revealed itself and never depends on the brand watcher's timing. */
function show(id) {
  for (const s of sections) {
    const node = $(s);
    node.hidden = s !== id;
    if (s === id) node.classList.add("in");
  }
  window.scrollTo({ top: 0, behavior: "instant" });
}

function regionChips(container, regionIds) {
  container.replaceChildren();
  const unique = [...new Set(regionIds)];
  regions().then((idx) => {
    const frag = document.createDocumentFragment();
    const chips = idx.chips || idx;
    for (const rid of unique) {
      const r = chips[rid] || { name: rid, abbrev: rid, area: "", fn: "", href: "/brain/" };
      frag.append(
        el("li", {},
          el("a", {
            class: "region-chip", href: r.href || "/brain/",
            title: (r.area ? r.area + " — " : "") + (r.fn || ""),
          },
            el("strong", {}, r.abbrev || rid), " ", r.name || "")));
    }
    container.replaceChildren(frag);
  });
}

async function renderChooser() {
  const list = $("test-index");
  const frag = document.createDocumentFragment(); // build fully, then swap — immune to render races
  let group = null;
  for (const [id, t] of Object.entries(TESTS)) {
    const meta = (await importWithTimeout(t.mod)).default;
    if (meta.group !== group) {
      group = meta.group;
      const li = el("li", { class: "group-row" }, group);
      li.setAttribute("role", "presentation");
      frag.append(li);
    }
    const hist = readHistory(id);
    const last = hist.length ? hist[hist.length - 1] : null;
    frag.append(
      el("li", {},
        el("a", { class: "test-card", href: `#/` + id },
          el("span", { class: "test-name" }, meta.name),
          el("span", { class: "test-measures" }, meta.measures),
          el("span", { class: "test-meta mono" },
            `≈ ${meta.minutes} min`,
            meta.mode === "scale" ? " · self-report" : " · performance",
            last ? ` · last run ${new Date(last.at).toLocaleDateString()}` : " · first run"))));
  }
  list.replaceChildren(frag);
}

async function renderBrief(id) {
  const meta = (await importWithTimeout(TESTS[id].mod)).default;
  $("brief-title").textContent = meta.name;
  if(!location.pathname.startsWith('/platform/run/')){
    let invite=$("instrument-invitation");if(!invite){invite=el('a',{id:'instrument-invitation',class:'btn ghost'},'Share an instrument invitation');$('begin-btn').after(invite);}invite.href='/platform/assignments/?instrument='+encodeURIComponent(id);
  }
  const facts = $("brief-facts");
  facts.replaceChildren(
    el("div", {}, el("dt", {}, "Measures"), el("dd", {}, meta.measures)),
    el("div", {}, el("dt", {}, "Duration"), el("dd", {}, `≈ ${meta.minutes} minutes`)),
    el("div", {}, el("dt", {}, "Mode"), el("dd", {}, meta.mode === "scale" ? "Self-report questionnaire" : "Performance task")),
    el("div", {}, el("dt", {}, "Reference"), el("dd", { html: meta.refsHtml || meta.refs }),),
  );
  const body = $("brief-body");
  body.replaceChildren(...meta.brief.map((p) => el("p", {}, p)));
  if (meta.safety) body.append(el("p", { class: "safety-note" }, meta.safety));
  regionChips($("brief-regions"), meta.regions);
  // a rejection inside a run must never read as "the instrument is broken":
  // it is caught, logged with its stack, and the brief stays up to retry
  $("begin-btn").onclick = () => {
    $("begin-btn").disabled = true;
    runTest(id)
      .catch((err) => {
        console.error("[battery] run failed:", err && err.stack || err);
        show("brief");
      })
      .finally(() => { $("begin-btn").disabled = false; });
  };
  show("brief");
  return meta;
}

async function runTest(id) {
  const meta = (await import(TESTS[id].mod)).default;
  $("run-name").textContent = meta.name;
  show("run");
  const stage = $("stage");
  stage.replaceChildren();
  const setProgress = (txt) => { $("run-progress").textContent = txt; };
  const setFoot = (html) => { $("run-foot").innerHTML = html; };
  let results;
  try {
    if(!window.invitedRun || !window.invitedRun.begin(id)) { show('brief'); return; }
    results = await meta.mount(stage, { observations: window.invitedRun.observations, el, wait, now, nextFrame, shuffled, awaitChoice, buttonRow, setProgress, setFoot, ms });
  } catch (err) {
    $("run-foot").textContent = "Something interrupted this run — choose the instrument again.";
    console.error(err);
    return;
  }
  window.invitedRun.end(results);
  renderResults(id, meta, results);
}

function renderResults(id, meta, results) {
  // An ungated block (e.g. accuracy below the instrument's threshold) shows
  // what happened but earns no score, no history entry, and no delta.
  $("results-title").textContent = results.incomplete ? "Block incomplete" : "Result";

  const grid = $("result-metrics");
  grid.replaceChildren();
  for (const m of results.metrics) {
    grid.append(
      el("div", { class: "metric" + (m.primary && !results.incomplete ? " primary" : "") },
        el("dt", {}, m.label),
        el("dd", {}, m.display ?? String(m.value)),
        m.hint ? el("small", {}, m.hint) : null));
  }

  const note = $("result-note");
  const prev = results.incomplete ? null : readHistory(id).slice(-1)[0];
  const primary = results.metrics.find((m) => m.primary);
  if (results.incomplete) {
    note.textContent = "A scored block needs every trial answered with at least 80% accuracy. This one stays unscored — run it again; quieter hands, same rule.";
  } else if (prev && primary && typeof prev[primary.key] === "number" && typeof primary.value === "number") {
    const delta = primary.value - prev[primary.key];
    const dir = delta === 0 ? "unchanged from" : (delta > 0 ? "+" : "−") + Math.abs(Math.round(delta * 100) / 100) + " vs";
    note.textContent = `One run is a photograph. This is run ${readHistory(id).length + 1}: ${dir} your previous (${new Date(prev.at).toLocaleDateString()}). Repeated sampling is what turns a number into a signal.`;
  } else if (primary) {
    note.textContent = "One run is a photograph. Run it again on another day — the change between runs is the signal.";
  } else {
    note.textContent = "";
  }

  if (!results.incomplete) storeHistory(id, results.metrics.reduce((a, m) => (a[m.key] = m.value, a), {}));

  // Publication-grade psychometric & statistical summary + APA/Nature snippet + BIDS JSON export
  const pub = computePublicationTelemetry(id, meta, results);
  let pubPanel = $("result-psychometrics");
  if (!pubPanel) {
    pubPanel = el("div", { id: "result-psychometrics", class: "result-psychometrics" });
    note.after(pubPanel);
  }
  pubPanel.replaceChildren();
  if (pub.summaryMetrics.length) {
    const head = el("div", { class: "pub-head" },
      el("span", { class: "pub-kicker mono" }, "PUBLICATION-GRADE PSYCHOMETRIC & STATISTICAL TELEMETRY"),
      el("span", { class: "pub-clock mono" }, `W3C rAF + performance.now() · N=${pub.nTotal} trials`)
    );
    const statGrid = el("dl", { class: "pub-metrics" },
      ...pub.summaryMetrics.map((sm) =>
        el("div", { class: "pub-metric" },
          el("dt", {}, sm.label),
          el("dd", { class: "mono" }, sm.value),
          sm.sub ? el("small", {}, sm.sub) : null
        )
      )
    );
    pubPanel.append(head, statGrid);
  }
  if (pub.citationText) {
    const copyBtn = el("button", {
      class: "btn ghost pub-copy-btn",
      type: "button",
      onclick: async () => {
        try {
          await navigator.clipboard.writeText(pub.citationText);
          copyBtn.textContent = "Copied APA / Nature Report ✓";
          setTimeout(() => { copyBtn.textContent = "Copy APA / Nature Methods & Results"; }, 2200);
        } catch {
          copyBtn.textContent = "Copy ready above";
        }
      },
    }, "Copy APA / Nature Methods & Results");

    const citeBox = el("div", { class: "pub-citation-box" },
      el("div", { class: "pub-citation-head" },
        el("span", { class: "pub-kicker mono" }, "MANUSCRIPT-READY METHODS & RESULTS SNIPPET"),
        copyBtn
      ),
      el("p", { class: "pub-citation-text", id: "pub-citation-text" }, pub.citationText)
    );
    pubPanel.append(citeBox);
  }

  const table = $("trial-table");
  table.replaceChildren();
  const exportTrials = pub.enrichedTrials?.length ? pub.enrichedTrials : (results.trials || []);
  if (results.trials?.length) {
    const cols = Object.keys(results.trials[0]);
    table.append(el("thead", {}, el("tr", {}, cols.map((c) => el("th", { scope: "col" }, c)))));
    const tbody = el("tbody", {});
    for (const t of results.trials) tbody.append(el("tr", {}, cols.map((c) => el("td", {}, t[c] ?? ""))));
    table.append(tbody);
  } else {
    table.replaceChildren(el("caption", {}, "This instrument reports summary metrics only."));
  }
  $("csv-btn").onclick = () => {
    const blob = new Blob([toCSV(exportTrials)], { type: "text/csv" });
    const a = el("a", { href: URL.createObjectURL(blob), download: `nanonetes-${id}-${new Date().toISOString().slice(0, 10)}.csv` });
    a.click();
    a.remove();
  };

  // Ensure BIDS JSON export button and 3D Brain circuit projection button exist in .result-actions
  const actionsBar = $("csv-btn")?.parentElement;
  if (actionsBar) {
    let bidsBtn = $("bids-btn");
    if (!bidsBtn) {
      bidsBtn = el("button", { class: "btn ghost", id: "bids-btn", type: "button" }, "Download BIDS JSON");
      $("csv-btn").after(bidsBtn);
    }
    bidsBtn.onclick = () => {
      const blob = new Blob([JSON.stringify(pub.bidsPayload, null, 2)], { type: "application/json" });
      const a = el("a", {
        href: URL.createObjectURL(blob),
        download: `sub-01_task-${id}_beh.json`,
      });
      a.click();
      a.remove();
    };

    let brainLink = $("result-brain-link");
    if (!brainLink) {
      brainLink = el("a", { class: "btn ghost", id: "result-brain-link", href: "/brain/" }, "View Engaged Regions in 3D Brain ↗");
      bidsBtn.after(brainLink);
    }
    const regList = Array.isArray(meta?.regions) && meta.regions.length ? meta.regions.slice(0, 12).join(",") : "";
    brainLink.href = regList ? `/brain/?sel=${encodeURIComponent(regList)}` : "/brain/";
  }

  // "Run again" restarts the block in place. It must NOT also change the hash:
  // that fires the router, whose brief render raced the new run and left the
  // user looking at the brief while the task played invisibly behind it.
  $("again-btn2").onclick = () => { runTest(id); };
  show("results");
}

/* ---------- router ---------- */

async function route(attempt = 0) {
  const hash = location.hash.replace(/^#\/?/, "");
  try {
    if (hash && TESTS[hash]) {
      await renderBrief(hash);
    } else {
      show("choose");
      await renderChooser();
    }
  } catch (err) {
    // A flaky network can fail the lazy module import — retry once, then
    // surface the failure in the chooser instead of a blank page.
    console.warn("route failed:", err);
    if (attempt === 0) {
      await wait(600);
      return route(1);
    }
    show("choose");
    const list = $("test-index");
    list.replaceChildren(
      el("li", { class: "group-row" }, "The battery could not load on this connection — pull to refresh and try again."));
  }
}
/* The orchestrator boots only where its own sections exist: test modules are
   imported for their metadata on data-driven pages (the instruments catalog,
   the landing list), and route() there would reach for #choose and crash the
   page's console. Inert off /battery/, unchanged on it. */
if (typeof document !== "undefined" && document.getElementById("choose")) {
  window.addEventListener("hashchange", route);
  route();
}
