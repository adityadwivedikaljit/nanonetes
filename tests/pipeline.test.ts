// B3 pipeline policy tests — retire/reactivate plans and log entries (pure).
import { test } from "node:test";
import assert from "node:assert/strict";
import { retirePlan, applyRetirement, reactivatePlan, logEntry, type Roster, type ContactConfig } from "../scripts/lib/control-plane-lib.ts";

const ROSTER: Roster = { therapists: [
  { slug: "anjali-gupta", sub: "anjali", name: "Dr. A" },
  { slug: "megha-psych", sub: "megha", name: "Dr. M" },
]};
const CONTACT: ContactConfig = { sites: { "megha-psych": { testMode: true } } };

test("retire plan: drops the roster entry and its contact override, keeps others", () => {
  const plan = retirePlan(ROSTER, CONTACT, "megha-psych");
  assert.equal(plan.roster.therapists.length, 1);
  assert.equal(plan.roster.therapists[0]!.slug, "anjali-gupta"); // the one survivor
  assert.equal(plan.contactConfig.sites!["megha-psych"], undefined);
  assert.equal(plan.entry.name, "Dr. M");
  assert.equal(ROSTER.therapists.length, 2, "input not mutated");
  assert.equal(CONTACT.sites!["megha-psych"]!.testMode, true, "input not mutated"); // the untouched override
});

test("retire plan: unknown slug and shared-subdomain guards", () => {
  assert.throws(() => retirePlan(ROSTER, CONTACT, "ghost"), /nothing to retire/);
  const shared: Roster = { therapists: [
    { slug: "a", sub: "same", name: "A" },
    { slug: "b", sub: "same", name: "B" },
  ]};
  assert.throws(() => retirePlan(shared, CONTACT, "a"), /shared by multiple/);
});

test("reactivate plan: adds the slot, refuses slug/sub collisions and missing fields", () => {
  const retired = retirePlan(ROSTER, CONTACT, "megha-psych").roster;
  const plan = reactivatePlan(retired, { slug: "megha-psych", sub: "megha", name: "Dr. M2", tagline: "t", specialty: "s" });
  assert.equal(plan.roster.therapists.length, 2);
  assert.throws(() => reactivatePlan(ROSTER, { slug: "anjali-gupta", sub: "anjali", name: "X", tagline: "t", specialty: "s" }), /already active/);
  assert.throws(() => reactivatePlan(ROSTER, { slug: "new-one", sub: "anjali", name: "X", tagline: "t", specialty: "s" }), /already taken/);
  assert.throws(() => reactivatePlan(ROSTER, { slug: "New One", sub: "x", name: "X", tagline: "t", specialty: "s" }), /lowercase/);
  assert.throws(() => reactivatePlan(ROSTER, { slug: "new-one", sub: "x", name: "", tagline: "t", specialty: "s" }), /required/);
});

test("log entries: normalized, dated, action-validated", () => {
  const e = logEntry({ slug: "s", sub: "s", action: "retired", client: "c", reason: "sold practice", by: "founder" });
  assert.equal(e.action, "retired");
  assert.ok(e.at.includes("T"));
  assert.equal(e.client, "c");
  assert.throws(() => logEntry({ slug: "s", sub: "s", action: "teleported" }), /action/);
});
