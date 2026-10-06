// shared/models.test.ts — Phase 1 model battery (pure; zero permissions).
// Round-trips: parse → serialize → parse must be the fixed point. Every
// parser must also REJECT its model's known lies with ParseError.

import { deepStrictEqual, throws } from "node:assert";
import { assertNever } from "./enums.ts";
import { capabilityToken, instrumentId, leadId, sectionId, siteSlug, userId } from "./ids.ts";
import { ParseError } from "./parse.ts";
import { appointmentFromApi } from "./models/appointment.ts";
import {
  anchoredPartFromRaw,
  partIndexFromRaw,
  vec3ToJson,
} from "./models/brain.ts";
import { featureConfigFromRaw } from "./models/feature.ts";
import { formDefinitionFromRaw, formFieldFromRaw, formLinkFromApi, formResponseFromApi } from "./models/form.ts";
import { instrumentMetaFromRaw } from "./models/instrument.ts";
import { leadFromRaw } from "./models/lead.ts";
import { profileFromApi } from "./models/profile.ts";
import { batteryResultFromApiRow, batteryResultFromJson, batteryResultToJson } from "./models/result.ts";
import { sectionFromRaw, sectionsRegistryFromRaw } from "./models/section.ts";
import { shareFromApi, shareState } from "./models/share.ts";
import { rosterFromRaw, siteFromRaw } from "./models/site.ts";
import { impersonationFromApi } from "./models/session.ts";
import { userFromApi } from "./models/user.ts";

const roundTrip = <T>(parse: (x: unknown) => T, value: unknown): T => {
  const once = parse(value);
  return parse(JSON.parse(JSON.stringify(once)));
};

Deno.test("user: API shape parses and round-trips", () => {
  const raw = { id: "u-1234", email: "doc@clinic.in", isAdmin: true, isTest: false, createdAt: 1759300000 };
  deepStrictEqual(roundTrip(userFromApi, raw), userFromApi(raw));
});

Deno.test("user: non-boolean isAdmin is a ParseError", () => {
  throws(() => userFromApi({ id: "u", email: "e@x.in", isAdmin: "yes", isTest: false, createdAt: 1 }), ParseError);
});

Deno.test("profile: null-vs-cleared trio stays null; role is an enum", () => {
  const p = profileFromApi({
    displayName: "Dr. A", role: "therapist", timezone: "Asia/Kolkata",
    age: null, gender: null, birthdate: null,
  });
  deepStrictEqual([p.age, p.gender, p.birthdate], [null, null, null]);
  throws(() => profileFromApi({ displayName: "X", role: "wizard" }), ParseError);
});

Deno.test("share: lifecycle law — active/revoked/expired", () => {
  const s = shareFromApi({
    id: "s1", token: "AbC-dEf_GhIjKlMnOpQrSt", url: "https://nanonetes.com/s/x",
    instrument: "stroop", resultId: "r1", expiresAt: 2000, revokedAt: null, createdAt: 1000,
  });
  deepStrictEqual(shareState(s, 1500), "active");
  deepStrictEqual(shareState(s, 2500), "expired");
  deepStrictEqual(shareState({ ...s, revokedAt: 1200 }, 1500), "revoked");
  throws(() => shareFromApi({ ...s, token: "short" }), ParseError);
});

Deno.test("result: the snake_case API row parses; canonical JSON round-trips", () => {
  const row = {
    id: "r1", instrument: "nback", battery_run_id: "run-9",
    payload: { meanRt: 812, accuracy: 0.91 }, created_at: 1759300123,
  };
  const r = batteryResultFromApiRow(row);
  deepStrictEqual(r.batteryRunId, "run-9");
  deepStrictEqual(batteryResultFromJson(batteryResultToJson(r)), r);
});

Deno.test("lead: seed row defaults, CRM-native N-id, and the branded-id law", () => {
  const seed = {
    id: "Lssc1ds", name: "Anjali Boutique", stage: "built", priority: "high",
    source: "warm whatsapp csv",
  };
  const l = leadFromRaw(seed);
  deepStrictEqual([l.business, l.phone, l.value, l.nextFollowUp, l.edited], ["", "", 0, null, false]);
  deepStrictEqual(leadFromRaw({ ...seed, id: "N1a2b3c4d5e6f", edited: 1 }).id, leadId("N1a2b3c4d5e6f"));
  throws(() => leadFromRaw({ ...seed, stage: "sizzling" }), ParseError);
  throws(() => leadFromRaw({ ...seed, id: "X99" }), ParseError);
});

Deno.test("site: tier absence means standard; garbage tiers refuse", () => {
  const s = siteFromRaw({ slug: "anjali-gupta", sub: "anjali", name: "Dr. A", tagline: "t", specialty: "s" });
  deepStrictEqual(s.tier, "standard");
  throws(() => siteFromRaw({ slug: "x", sub: "x", name: "n", tagline: "t", specialty: "s", tier: "gold" }), ParseError);
  deepStrictEqual(rosterFromRaw({ apex: "nanonetes.com", therapists: [] }).therapists.length, 0);
});

Deno.test("sections: registry parses into a Map keyed by slug", () => {
  const reg = sectionsRegistryFromRaw({
    _doc: "x", _version: 2, generatedAt: "2026-10-01T00:00:00Z",
    sites: { "anjali-gupta": { site: "anjali.nanonetes.com", slug: "anjali-gupta", sections: [{ id: "intro", title: "Intro", order: 1 }] } },
  });
  deepStrictEqual(reg.sites.get(siteSlug("anjali-gupta"))?.sections[0]?.id, sectionId("intro"));
  deepStrictEqual(sectionFromRaw({ id: "fees", title: null, order: 2 }).title, null);
});

Deno.test("features: all six flags required; unknown keys refuse; overrides map", () => {
  const cfg = featureConfigFromRaw({
    features: {
      booking: { enabled: true }, crisisNote: { enabled: true }, fees: { enabled: true },
      faq: { enabled: true }, testimonialsSlot: { enabled: false }, blogLink: { enabled: true },
    },
    sites: { "shreya-tyagi": { faq: false } },
  });
  deepStrictEqual(cfg.sites.get(siteSlug("shreya-tyagi"))?.get("faq"), false);
  throws(
    () =>
      featureConfigFromRaw({
        features: {
          booking: { enabled: true }, crisisNote: { enabled: true }, fees: { enabled: true },
          faq: { enabled: true }, testimonialsSlot: { enabled: false }, testimonials: { enabled: true },
        },
      }),
    ParseError,
  );
});

Deno.test("instrument: mode is an enum; brief must be strings; regions default empty", () => {
  const meta = instrumentMetaFromRaw(
    { name: "Stroop", group: "Attention", measures: "interference", minutes: 4, mode: "performance", brief: ["Do the thing."] },
    instrumentId("stroop"),
  );
  deepStrictEqual([meta.mode, meta.regions], ["performance", []]);
  throws(
    () => instrumentMetaFromRaw({ name: "X", group: "g", measures: "m", minutes: 1, mode: "vibes", brief: [] }, instrumentId("x")),
    ParseError,
  );
});

Deno.test("brain: ONE species — anchored parts parse with vec3 triples; index parts parse", () => {
  const r = anchoredPartFromRaw({
    id: "caudate_nucleus_L", name: "Caudate nucleus", abbr: "Cd", side: "L", kind: "internal",
    lobe: "frontal", node: "Caudate_L", pos: [1, 2, 3], normal: [0, 0, 1], mni: [-10, 8, 12],
    pages: "p. 214", desc: "d",
  });
  deepStrictEqual(vec3ToJson(r.mni), [-10, 8, 12]);
  deepStrictEqual(r.category, "Regions of record");
  throws(() => anchoredPartFromRaw({ ...{ side: "X" }, id: "i", name: "n", abbr: "a", kind: "surface", lobe: "l", node: "nd", pos: [0, 0, 0], normal: [0, 0, 0], mni: [0, 0, 0] }), ParseError);
  const idx = partIndexFromRaw([{ name: "Nucleus accumbens", abbr: "NAc", category: "Nuclei and Subcortical Brain Areas", pages: "" }]);
  deepStrictEqual(idx.items[0]?.abbr, "NAc");
  deepStrictEqual(idx.items[0]?.category, "Nuclei and Subcortical Brain Areas");
});

Deno.test("forms: field grammar mirrors validateFormDef", () => {
  deepStrictEqual(formFieldFromRaw({ id: "mood", label: "Mood", type: "likert", max: 7 }).max, 7);
  throws(() => formFieldFromRaw({ id: "x", label: "X", type: "choice", options: ["only"] }), ParseError);
  throws(() => formFieldFromRaw({ id: "y", label: "Y", type: "likert", max: 11 }), ParseError);
  throws(() => formFieldFromRaw({ id: "Bad_Id", label: "Z", type: "text" }), ParseError);
  const def = formDefinitionFromRaw({ title: "Intake", fields: [{ id: "a", label: "A", type: "text", required: true }] });
  deepStrictEqual(def.fields[0]?.required, true);
  const link = formLinkFromApi({ id: "f1", token: "AbC-dEf_GhIjKlMnOpQrSt", url: "https://nanonetes.com/f/t", formId: "form-1", expiresAt: null, revokedAt: null, createdAt: 5 });
  deepStrictEqual(link.expiresAt, null);
  throws(() => formResponseFromApi({ id: "r", patientRef: "t", payload: { nested: {} }, submittedAt: 1 }), ParseError);
});

Deno.test("appointments: forward-only status vocabulary", () => {
  const a = appointmentFromApi({ id: "ap1", patientEmail: "p@x.in", scheduledAt: 100, status: "scheduled", notes: null, createdAt: 90 });
  deepStrictEqual(a.status, "scheduled");
  throws(() => appointmentFromApi({ id: "ap1", patientEmail: "p@x.in", scheduledAt: 100, status: "maybe", notes: null, createdAt: 90 }), ParseError);
});

Deno.test("session: impersonation record parses", () => {
  const i = impersonationFromApi({ sid: "abc", userId: "u-9", expiresAt: 123 });
  deepStrictEqual(i.userId, userId("u-9"));
});

Deno.test("ids: capability tokens are 22 chars; every brand refuses junk", () => {
  deepStrictEqual(capabilityToken("AbC-dEf_GhIjKlMnOpQrSt"), "AbC-dEf_GhIjKlMnOpQrSt");
  throws(() => capabilityToken("too-short"), ParseError);
  throws(() => instrumentId("STROOP"), ParseError);
  throws(() => siteSlug("Anjali Gupta"), ParseError);
  throws(() => userId(""), ParseError);
});

Deno.test("assertNever: exhaustiveness is a runtime + compile-time law", () => {
  function labelFor(mode: "scale" | "performance"): string {
    switch (mode) {
      case "scale":
        return "self-report";
      case "performance":
        return "performance";
      default:
        return assertNever(mode, "instrument mode");
    }
  }
  deepStrictEqual(labelFor("scale"), "self-report");
});
