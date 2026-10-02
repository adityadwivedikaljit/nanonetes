// Therapist workspace behaviour (C3) — builder, links, responses, CSV.
// Identity via brand auth.js (window.NN_AUTH.onAuth); API via the
// nn-results.js bearer helper (window.NN_RESULTS.api). Every failure
// speaks through #workspace-status; nothing fails silently.
//
// Phase 4c: ported 1:1 from the deleted brand workspace.js script into this
// module. Faithful-port law: zero behavior change — every DOM id, message
// string, status tone, API path and validation branch is byte-equal; only
// types + the module system changed. auth.js / nn-results.js stay shared
// plain-JS runtimes loaded by the page BEFORE this bundle (never imported):
// this app consumes them through web/shared/globals.d.ts.

/// <reference path="../../shared/globals.d.ts" />
/// <reference lib="dom" />

// Browser-only bundle: the brand runtimes (auth.js, nn-results.js) publish
// their surfaces on window, so `window.NN_*` is the ported source's own idiom.
// deno-lint-ignore-file no-window

import {
  appointmentFromApi,
  type Form,
  type FormDefinition,
  formFromApi,
  type FormField,
  type FormFieldType,
  formLinkFromApi,
  formResponseFromApi,
  type FormResponse,
  formSummaryFromApi,
  type FormSummary,
  ParseError,
} from "../../../shared/mod.ts";

/** The nn-results.js bridge, as passed around the render pipeline. */
type Api = typeof window.NN_RESULTS.api;

const $ = (id: string): HTMLElement => document.getElementById(id) as HTMLElement;

const status = $("workspace-status");

function say(message: string, tone = "ok"): void {
  status.textContent = message;
  status.dataset.tone = tone;
}

/**
 * The bridge always rejects with Error + .code; other throws (fetch, DOM)
 * are Errors too. This is the old code's bare `err.message` read: any
 * non-Error throw renders "undefined" in the status line exactly as before
 * (no instanceof narrowing that could change the output text).
 */
function errMessage(err: unknown): string {
  // nn-results.js rejects with new Error(...), so .message is a string; on a
  // hypothetical non-Error throw the old `"x" + err.message` rendered
  // "undefined" — this read does the same coercion at the same sites.
  return (err as { message: string }).message;
}

/**
 * Parse at the API boundary with the shared model. Faithful-port law: the
 * pre-bundle app rendered whatever the server sent without validating, so a
 * payload that no longer matches the model falls back to the raw object
 * (cast) instead of throwing where the old code would have rendered. Every
 * field-access expression below is unchanged, so the fallback behaves
 * exactly like the old code on mismatched data.
 */
function parseLoose<T>(raw: unknown, parse: (x: unknown) => T): T {
  try {
    return parse(raw);
  } catch (err) {
    if (err instanceof ParseError) return raw as T;
    throw err;
  }
}

/** List variant: elements parse individually; a non-array stays raw (the
 *  old code's `.length` / for..of reads then fail exactly as before). */
function parseListLoose<T>(raw: unknown, parse: (x: unknown) => T): T[] {
  return Array.isArray(raw) ? raw.map((x) => parseLoose(x, parse)) : raw as T[];
}

/**
 * /api/workspace/results GET rows (db.listResultIntakes: id, shareToken,
 * instrument, resultCreatedAt, payload, createdAt) — Phase 1 has no shared
 * model for the therapist intake timeline, so the old raw handling stays:
 * a local structural view of exactly the fields the old code read, with
 * identical property accesses on mismatched data.
 */
interface WorkspaceIntake {
  readonly id: string;
  readonly shareToken: string;
  readonly instrument: string;
  readonly resultCreatedAt: number;
}

/** /api/workspace/results POST echo — same: no shared model, raw handling. */
interface IntakeEcho {
  readonly duplicate?: unknown;
  readonly instrument?: unknown;
}

/* ---------- builder ---------- */

let fieldSeq = 0;

function addBuilderField(prefill: { label?: string; type?: string; required?: boolean } = {}): void {
  fieldSeq += 1;
  const row = document.createElement("div");
  row.className = "builder-field";

  const line1 = document.createElement("div");
  line1.className = "builder-field-row";
  const label = document.createElement("input");
  label.className = "builder-input";
  label.type = "text";
  label.placeholder = "Question text (label)";
  label.maxLength = 200;
  label.value = prefill.label ?? "";
  const type = document.createElement("select");
  type.className = "builder-select";
  for (const [v, name] of [["text", "Short text"], ["likert", "Likert scale"], ["choice", "Multiple choice"]] as const) {
    const opt = document.createElement("option");
    opt.value = v;
    opt.textContent = name;
    type.append(opt);
  }
  type.value = prefill.type ?? "text";
  const required = document.createElement("label");
  required.className = "builder-required";
  const requiredBox = document.createElement("input");
  requiredBox.type = "checkbox";
  requiredBox.checked = !!prefill.required;
  required.append(requiredBox, document.createTextNode(" required"));
  const remove = document.createElement("button");
  remove.type = "button";
  remove.className = "btn ghost builder-remove";
  remove.textContent = "Remove";
  remove.addEventListener("click", () => row.remove());
  line1.append(label, type, required, remove);

  const options = document.createElement("input");
  options.className = "builder-input builder-options";
  options.type = "text";
  options.placeholder = "Choices, separated by commas (multiple choice only)";
  options.hidden = type.value !== "choice";
  type.addEventListener("change", () => {
    options.hidden = type.value !== "choice";
  });

  row.append(line1, options);
  $("builder-fields").append(row);
}

/** Collect the builder DOM into an API-shaped definition, or return errors. */
function buildDefinition(): { error: string } | { value: FormDefinition } {
  const title = ($("builder-title") as HTMLInputElement).value.trim();
  if (!title) return { error: "Give the questionnaire a title." };
  const rows = [...document.querySelectorAll("#builder-fields .builder-field")];
  if (!rows.length) return { error: "Add at least one field." };
  const fields: FormField[] = [];
  const used = new Set<string>();
  for (const row of rows) {
    const label = (row.querySelector(".builder-input") as HTMLInputElement).value.trim();
    if (!label) return { error: "Every field needs question text." };
    // The select's options are exactly FORM_FIELD_TYPES, so its value is
    // always one of the three field types.
    const type = (row.querySelector(".builder-select") as HTMLSelectElement).value as FormFieldType;
    const required = (row.querySelector("input[type=checkbox]") as HTMLInputElement).checked;
    const field: { id: string; label: string; type: FormFieldType; required: boolean; options?: string[] } = {
      id: "q" + (fields.length + 1),
      label,
      type,
      required,
    };
    if (type === "choice") {
      const opts = (row.querySelector(".builder-options") as HTMLInputElement).value.split(",").map((s) => s.trim())
        .filter(Boolean);
      if (opts.length < 2) return { error: `"${label}" is multiple choice — give at least two comma-separated options.` };
      field.options = opts;
    }
    used.add(field.id);
    fields.push(field);
  }
  return { value: { title, fields } };
}

async function createForm(api: Api): Promise<void> {
  const built = buildDefinition();
  if ("error" in built) return say(built.error, "error");
  try {
    const { form } = await api("/api/forms", { method: "POST", body: built.value });
    say(`"${parseLoose(form, formFromApi).title}" created — hand out a link below.`);
    ($("builder-form") as HTMLFormElement).reset();
    $("builder-fields").replaceChildren();
    addBuilderField();
    await renderForms(api);
  } catch (err) {
    say("Create failed: " + errMessage(err), "error");
  }
}

/* ---------- forms list ---------- */

async function renderForms(api: Api): Promise<void> {
  const list = $("forms-list");
  const empty = $("forms-empty");
  const { forms } = await api("/api/forms");
  const parsed = parseListLoose(forms, formSummaryFromApi);
  list.replaceChildren();
  empty.hidden = parsed.length > 0;
  for (const f of parsed) list.append(await formCard(api, f));
  $("forms-section").hidden = false;
}

async function formCard(api: Api, form: FormSummary): Promise<HTMLElement> {
  const li = document.createElement("li");
  li.className = "form-card";
  const { form: full } = await api(`/api/forms/${form.id}`); // full schema for answer summaries
  const fullForm = parseLoose(full, formFromApi);

  const head = document.createElement("div");
  head.className = "form-card-head";
  head.append(
    el("span", "form-card-title", form.title),
    el("span", "form-card-meta", `${form.fieldCount} fields · created ${fmtDate(form.createdAt)}`),
  );

  const actions = document.createElement("div");
  actions.className = "form-card-actions";
  const newLink = document.createElement("button");
  newLink.type = "button";
  newLink.className = "btn ghost";
  newLink.textContent = "New completion link";
  newLink.addEventListener("click", async () => {
    try {
      const { link } = await api(`/api/forms/${form.id}/links`, { method: "POST", body: {} });
      await copyText(parseLoose(link, formLinkFromApi).url);
      say("Link created and copied — anyone holding it can answer once per device.");
      await renderForms(api);
    } catch (err) {
      say("Link failed: " + errMessage(err), "error");
    }
  });
  const csv = document.createElement("button");
  csv.type = "button";
  csv.className = "btn ghost";
  csv.textContent = "Export CSV";
  csv.addEventListener("click", async () => {
    try {
      const res = await window.NN_RESULTS.apiRaw(`/api/forms/${form.id}/responses.csv`);
      if (!res.ok) throw new Error("export failed");
      const blob = await res.blob();
      const a = document.createElement("a");
      a.href = URL.createObjectURL(blob);
      a.download = `form-${form.id}.csv`;
      a.click();
      URL.revokeObjectURL(a.href);
      say("CSV exported.");
    } catch (err) {
      say("Export failed: " + errMessage(err), "error");
    }
  });
  const remove = document.createElement("button");
  remove.type = "button";
  remove.className = "btn ghost";
  remove.textContent = "Delete";
  remove.addEventListener("click", async () => {
    try {
      await api(`/api/forms/${form.id}`, { method: "DELETE" });
      say("Questionnaire deleted — its links stop working everywhere.");
      await renderForms(api);
    } catch (err) {
      say("Delete failed: " + errMessage(err), "error");
    }
  });
  actions.append(newLink, csv, remove);

  li.append(head, actions);

  const { links } = await api(`/api/forms/${form.id}/links`);
  const parsedLinks = parseListLoose(links, formLinkFromApi);
  if (parsedLinks.length) {
    const linkList = document.createElement("ul");
    linkList.className = "form-links";
    for (const l of parsedLinks) {
      const row = document.createElement("li");
      row.className = "form-link-row";
      const state = l.revokedAt
        ? "revoked"
        : l.expiresAt && l.expiresAt <= Math.floor(Date.now() / 1000)
        ? "expired"
        : "active";
      row.append(
        el("span", "form-link-state", state),
        el("code", "form-link-url", l.url),
      );
      if (state === "active") {
        const copy = document.createElement("button");
        copy.type = "button";
        copy.className = "btn ghost";
        copy.textContent = "Copy";
        copy.addEventListener("click", async () => {
          const okk = await copyText(l.url);
          say(okk ? "Link copied." : "Copy failed — select the link text.", okk ? "ok" : "error");
        });
        const revoke = document.createElement("button");
        revoke.type = "button";
        revoke.className = "btn ghost";
        revoke.textContent = "Revoke";
        revoke.addEventListener("click", async () => {
          try {
            await api(`/api/links/${l.id}`, { method: "DELETE" });
            await renderForms(api);
          } catch (err) {
            say("Revoke failed: " + errMessage(err), "error");
          }
        });
        row.append(copy, revoke);
      }
      linkList.append(row);
    }
    li.append(linkList);
  }

  const { responses } = await api(`/api/forms/${form.id}/responses`);
  const parsedResponses = parseListLoose(responses, formResponseFromApi);
  if (parsedResponses.length) {
    const wrap = document.createElement("details");
    wrap.className = "form-responses-wrap";
    const summary = el("summary", "", `${parsedResponses.length} response${parsedResponses.length === 1 ? "" : "s"}`);
    const list = document.createElement("div");
    list.className = "form-responses";
    for (const r of parsedResponses) {
      const row = document.createElement("div");
      row.className = "form-response";
      row.append(el("span", "form-response-when", fmtDate(r.submittedAt) + " · " + (r.patientRef ?? "").slice(0, 8) + "…"));
      row.append(el("span", "", summarize(fullForm, r)));
      list.append(row);
    }
    wrap.append(summary, list);
    li.append(wrap);
  }
  return li;
}

function summarize(form: Form, r: FormResponse): string {
  const parts = [];
  for (const f of form.fields ?? []) {
    const v = r.payload[f.id];
    if (v !== undefined && v !== null && v !== "") parts.push(`${f.label}: ${v}`);
  }
  return parts.join(" · ") || "(no visible answers)";
}

/* ---------- respondents (identity-free) ---------- */

async function renderPatients(api: Api): Promise<void> {
  const list = $("patients-list");
  const empty = $("patients-empty");
  const { forms } = await api("/api/forms");
  const counts = new Map<string, number>();
  for (const f of parseListLoose(forms, formSummaryFromApi)) {
    const { responses } = await api(`/api/forms/${f.id}/responses`);
    for (const r of parseListLoose(responses, formResponseFromApi)) {
      counts.set(r.patientRef, (counts.get(r.patientRef) ?? 0) + 1);
    }
  }
  list.replaceChildren();
  empty.hidden = counts.size > 0;
  for (const [ref, n] of counts) {
    const row = document.createElement("li");
    row.className = "patient-row";
    row.append(el("code", "patient-ref", ref.slice(0, 10) + "…"), el("span", "patient-count", `${n} response${n === 1 ? "" : "s"}`));
    list.append(row);
  }
  $("patients-section").hidden = false;
}

/* ---------- shared helpers ---------- */

function el(tag: string, cls: string, text?: string): HTMLElement {
  const n = document.createElement(tag);
  if (cls) n.className = cls;
  if (text !== undefined) n.textContent = text;
  return n;
}

function fmtDate(unixSec: number): string {
  return new Date(unixSec * 1000).toLocaleString();
}

async function copyText(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    const ta = document.createElement("textarea");
    ta.value = text;
    document.body.append(ta);
    ta.select();
    const ok = document.execCommand("copy");
    ta.remove();
    return ok;
  }
}

/* ---------- shared results intake (per-patient timeline) ---------- */

async function renderIntakes(api: Api): Promise<void> {
  const list = $("intakes-list");
  const empty = $("intakes-empty");
  const { intakes } = await api("/api/workspace/results");
  const rows = intakes as WorkspaceIntake[]; // no shared model — raw handling (see WorkspaceIntake)
  list.replaceChildren();
  empty.hidden = rows.length > 0;
  const byPatient = new Map<string, WorkspaceIntake[]>();
  for (const it of rows) {
    if (!byPatient.has(it.shareToken)) byPatient.set(it.shareToken, []);
    byPatient.get(it.shareToken)!.push(it);
  }
  for (const [token, rows] of byPatient) {
    const patient = document.createElement("li");
    patient.className = "patient-row";
    patient.append(
      el("code", "patient-ref", token.slice(0, 10) + "…"),
      el("span", "patient-count", `${rows.length} result${rows.length === 1 ? "" : "s"}`),
    );
    const timeline = document.createElement("ul");
    timeline.className = "form-links";
    for (const r of rows) {
      const line = document.createElement("li");
      line.className = "form-link-row";
      line.append(
        el("span", "form-link-state", r.instrument),
        el("span", "", "ran " + fmtDate(r.resultCreatedAt)),
      );
      const remove = document.createElement("button");
      remove.type = "button";
      remove.className = "btn ghost";
      remove.textContent = "Remove";
      remove.addEventListener("click", async () => {
        try {
          await api(`/api/workspace/results/${r.id}`, { method: "DELETE" });
          await renderIntakes(api);
        } catch (err) {
          say("Remove failed: " + errMessage(err), "error");
        }
      });
      line.append(remove);
      timeline.append(line);
    }
    patient.append(timeline);
    list.append(patient);
  }
  $("intake-section").hidden = false;
}

$("intake-form").addEventListener("submit", async (e) => {
  e.preventDefault();
  const input = $("intake-url") as HTMLInputElement;
  let token = "";
  try {
    token = new URL(input.value).pathname.split("/").filter(Boolean).pop() ?? "";
  } catch {
    token = input.value.trim();
  }
  try {
    const { intake } = await window.NN_RESULTS.api("/api/workspace/results", { method: "POST", body: { token } });
    const echo = intake as IntakeEcho; // no shared model — raw handling (see IntakeEcho)
    if (echo?.duplicate) {
      say("Already in the timeline — pasting twice adds nothing.");
      return;
    }
    say(`Added: ${echo.instrument}.`);
    input.value = "";
    await renderIntakes(window.NN_RESULTS.api);
  } catch (err) {
    say((err as { code?: unknown }).code === "validation_failed"
      ? "That doesn't look like a result link."
      : errMessage(err), "error");
  }
});

/* ---------- appointments ---------- */

const APPT_ACTIONS = [["completed", "Complete"], ["cancelled", "Cancel"], ["no_show", "No-show"]] as const;

async function renderAppointments(api: Api): Promise<void> {
  const list = $("appointments-list");
  const empty = $("appointments-empty");
  const { appointments } = await api("/api/appointments");
  const rows = parseListLoose(appointments, appointmentFromApi);
  list.replaceChildren();
  empty.hidden = rows.length > 0;
  for (const a of rows) {
    const row = document.createElement("li");
    row.className = "patient-row";
    row.append(
      el("span", "patient-ref", a.patientEmail),
      el("span", "", new Date(a.scheduledAt * 1000).toLocaleString()),
      el("span", "form-link-state", a.status),
    );
    if (a.notes) row.append(el("span", "patient-count", a.notes));
    if (a.status === "scheduled") {
      const actions = document.createElement("span");
      actions.className = "form-card-actions";
      for (const [statusValue, label] of APPT_ACTIONS) {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "btn ghost";
        btn.textContent = label;
        btn.addEventListener("click", async () => {
          try {
            await api(`/api/appointments/${a.id}`, { method: "PATCH", body: { status: statusValue } });
            await renderAppointments(api);
          } catch (err) {
            say("Update failed: " + errMessage(err), "error");
          }
        });
        actions.append(btn);
      }
      row.append(actions);
    }
    list.append(row);
  }
  $("appointments-section").hidden = false;
}

$("appointment-form").addEventListener("submit", async (e) => {
  e.preventDefault();
  const when = Math.floor(new Date(($("appt-when") as HTMLInputElement).value).getTime() / 1000);
  try {
    await window.NN_RESULTS.api("/api/appointments", {
      method: "POST",
      body: {
        patientEmail: ($("appt-email") as HTMLInputElement).value.trim(),
        scheduledAt: when,
        notes: ($("appt-notes") as HTMLInputElement).value.trim() || undefined,
      },
    });
    say("Booked.");
    ($("appointment-form") as HTMLFormElement).reset();
    await renderAppointments(window.NN_RESULTS.api);
  } catch (err) {
    say(errMessage(err), "error");
  }
});

/* ---------- wiring ---------- */

function showSignedOut(): void {
  $("signin-prompt").hidden = false;
  for (const id of ["builder-section", "forms-section", "patients-section", "intake-section", "appointments-section"]) {
    $(id).hidden = true;
  }
  status.textContent = "";
}

$("signin-open").addEventListener("click", () => window.NN_AUTH.open());
$("builder-add").addEventListener("click", () => addBuilderField());
$("builder-form").addEventListener("submit", (e) => {
  e.preventDefault();
  createForm(window.NN_RESULTS.api);
});

window.NN_AUTH.onAuth(async (user) => {
  if (!user) {
    showSignedOut();
    return;
  }
  $("signin-prompt").hidden = true;
  if (!$("builder-fields").children.length) addBuilderField();
  try {
    await renderForms(window.NN_RESULTS.api);
    await renderPatients(window.NN_RESULTS.api);
    await renderIntakes(window.NN_RESULTS.api);
    await renderAppointments(window.NN_RESULTS.api);
    $("builder-section").hidden = false;
  } catch (err) {
    say("Could not load your workspace: " + errMessage(err), "error");
  }
});
