# Neural correlates of the battery — Section 1: Attention & cognitive control

**Scope.** The five instruments of the brand site's first battery group — Stroop,
Eriksen flanker, Go/No-Go, Stop-signal task, Task switching (`/battery/#stroop` …
`/#switching`). One file per section; this is section 1 of 4 on nanonetes.com.

**Ground rules of this file.** Every linked paper is open-access (free to view or
download at the link). Every link was fetched and returned HTTP 200 on 2026-10-01,
and every title below was read off the linked page itself — nothing cited from
memory, nothing fabricated. Foundational reviews that are *not* open-access are
named and linked to a free abstract only, and marked as such. Older papers appear
only where they are canonical and not refuted by modern work.

---

## 1. Stroop — `/battery/#stroop`

**What it probes.** Naming a colour while reading fights the response: incongruent
trials ("RED" printed in blue) slow people down and light up the control machinery
that resolves the clash.

**The correlate story.** The dorsal anterior cingulate cortex (dACC) is the
signature region — it tracks the conflict between competing responses and, per the
canonical conflict-monitoring model, recruits lateral prefrontal cortex to tighten
control on the next trial (Botvinick et al., 2004 — *Psychophysiology*, the
standard review; abstract free at [PubMed 15556023](https://pubmed.ncbi.nlm.nih.gov/15556023/),
full text paywalled). The open literature below shows the signal is real but not
simple: ACC responses can occur independently of response-level conflict, and the
conflict dynamics unfold over tens of milliseconds in measurable EEG/EMG cascades.

**Open-access papers**

- [Anterior cingulate cortex activity can be independent of response conflict in Stroop-like tasks](https://pmc.ncbi.nlm.nih.gov/articles/PMC1564252/) —
  Roelofs et al., 2006 (PNAS). Shows ACC can signal conflict from *input* overlap
  alone, free of response conflict — the key boundary condition on the
  conflict-monitoring story.
- [A fine-grained time course investigation of brain dynamics during conflict monitoring](https://pmc.ncbi.nlm.nih.gov/articles/PMC6403345/) —
  Ruggeri et al., 2019. Millisecond-resolution EEG/EMG of the Stroop cascade:
  where in time the conflict signal arises and how it propagates to control.

## 2. Eriksen flanker — `/battery/#flanker`

**What it probes.** Respond to a centre arrow while irrelevant flanking arrows
point the same or the wrong way — distraction resistance without any reading
component (the Stroop's non-verbal sibling).

**The correlate story.** The conflict network again — dACC plus superior/middle
frontal regions — with the BOLD flanker effect overlapping but dissociable from
the Simon effect (irrelevant-position conflict), which argues task-specific
flavours of control inside a shared circuit. Oscillatory work pins the interference
signature in midfrontal theta-band dynamics.

**Open-access papers**

- [Common and distinct BOLD correlates of Simon and flanker conflicts which can(not) be reduced to time-on-task effects](https://pmc.ncbi.nlm.nih.gov/articles/PMC10777776/) —
  Wojciechowski et al., 2024. Careful fMRI dissociation of flanker-specific vs
  shared conflict activations, controlling for the mundane time-on-task account.
- [Parsing the Flanker task to reveal behavioral and oscillatory correlates of unattended conflict interference](https://www.nature.com/articles/s41598-019-50464-x) —
  Brunetti et al., 2019 (Scientific Reports). Oscillatory (theta/alpha) signature
  of flanker conflict when the conflict is in unattended input.

## 3. Go / No-Go — `/battery/#gonogo`

**What it probes.** Tap on frequent "Go" cues, withhold on rare "No-Go" cues —
preemptive impulse control: can you *not* act?

**The correlate story.** Successful withholding recruits the right inferior
frontal gyrus (rIFG) and pre-supplementary motor area (pre-SMA), with No-Go
targets also driving ACC — the fronto-basal-ganglia brake assembly shared with
the stop-signal task. Two honest complications from the open literature: the
"left-hemisphere efficiency" finding (Hirose) shows implementation is not
strictly right-lateralised, and cognitive modelling (Weigard) shows part of what
fMRI calls "inhibition" activity is really response-selection and vigilance
arithmetic — a caveat we carry into how we phrase instrument reports.

**Open-access papers**

- [Neural Correlates of a Go/NoGo Task with Alcohol Stimuli in Light and Heavy Young Drinkers](https://pmc.ncbi.nlm.nih.gov/articles/PMC4179865/) —
  Ames et al., 2014. Clean fMRI mapping of Go/No-Go inhibition (rIFG, pre-SMA,
  ACC) and how trait impulsivity reshapes it.
- [Efficiency of Go/No-Go Task Performance Implemented in the Left Hemisphere](https://pmc.ncbi.nlm.nih.gov/articles/PMC6622353/) —
  Hirose et al., 2012 (The Journal of Neuroscience 32(26):9059). Against a
  purely right-hemisphere story: Go/No-Go can be implemented efficiently by
  either hemisphere, depending on the stimuli.
- [Cognitive modeling informs interpretation of go/no-go task-related neural activations and their links to externalizing psychopathology](https://www.biorxiv.org/content/10.1101/614420v1) —
  Weigard et al., preprint (bioRxiv; openly viewable). The computational caveat:
  what No-Go fMRI activations actually index, decomposed.

## 4. Stop-signal task (SST) — `/battery/#stopsignal`

**What it probes.** The Go/No-Go brake applied *after* the action has already
started: a stop signal arrives mid-preparation and you must cancel. The derived
measure — stop-signal reaction time (SSRT) — is the field's standard index of
inhibitory control speed.

**The correlate story.** The best-mapped circuit in the battery: right IFG →
pre-SMA → subthalamic nucleus (STN) via the "hyperdirect" pathway. Aron &
Poldrack's lesion-plus-fMRI work established right inferior frontal cortex as
critical for stopping and the STN as the fast subcortical brake; direct STN
stimulation studies provide the causal cherry.

**Open-access papers**

- [Cortical and Subcortical Contributions to Stop Signal Response Inhibition: Role of the Subthalamic Nucleus](https://pmc.ncbi.nlm.nih.gov/articles/PMC6793670/) —
  Aron & Poldrack, 2006 (The Journal of Neuroscience). The foundational paper of
  the rIFG–STN stopping model.
- [Activation of Subthalamic Nucleus Stop Circuit Disrupts Cognitive Performance](https://www.eneuro.org/content/7/5/ENEURO.0159-20.2020) —
  Heston et al., 2020 (eNeuro). Causal, stimulation-based evidence that the STN
  stop circuit does what the model says — and what happens to cognition when it
  is driven.

## 5. Task switching — `/battery/#switching`

**What it probes.** Sorting rules flip (by colour, then by shape…); the
switch cost — slower, error-prone trials right after a rule change — indexes
cognitive flexibility and the price of changing mental sets.

**The correlate story.** A distributed frontoparietal control network:
dorsolateral and ventrolateral prefrontal cortex, pre-SMA, and posterior parietal
cortex, with basal-ganglia contributions to set updating. Resting-state work
shows that the strength of intrinsic frontoparietal connectivity tracks both
switch cost and individual differences in flexibility — the bridge from task
activation to trait-level brain organisation.

**Open-access papers**

- [Task-switching Cost and Intrinsic Functional Connectivity in the Human Brain: Toward Understanding Individual Differences in Cognitive Flexibility](https://pmc.ncbi.nlm.nih.gov/articles/PMC4696812/) —
  Yin et al., 2015 (PLoS ONE). Switch cost predicted by resting-state
  frontoparietal connectivity — the instrument's neural correlate at the trait
  level.

---

## Cross-task synthesis

The five instruments triangulate **one control network from different angles**:
the dACC detects conflict (Stroop, flanker), the right IFG–pre-SMA–STN chain
brakes action (Go/No-Go, SST), and frontoparietal circuitry reconfigures task
sets (switching). Correlated individual differences across these tasks are what
the literature calls executive function — not one spot in the brain, but the
coupling strength of this loop. For Nanonetes: these five regions anchor directly
into the atlas (dACC, right IFG, pre-SMA, STN, dlPFC), which is the natural place
for battery scores to become atlas overlays.

**Standing caveat (carried into product copy):** fMRI activation is a
population-level average, not a per-person readout; task scores and neural
correlates are group-level science. Instrument reports state what the task
measures behaviourally and cite the circuit as context — they never claim to
image the user.

---

*Compiled 2026-10-01 by designer (CEO site round; named Alexandria at the time — CEO naming ruling 2026-10-02) for Aditya — every link fetched
and title-verified same day. Next section on request: Working memory & speed.*
