import assert from "node:assert/strict";
import { test } from "node:test";
import { ask, search } from "../lib/server/engine";
import { buildSeed, toDoc, toTemplate } from "../lib/server/seed";

const seed = buildSeed(() => "2026-01-01T00:00:00.000Z");
const templates = seed.answer_templates.map(toTemplate);
const access = new Set(seed.document_access.map((a) => `${a.document_id}|${a.user_email}`));
const docsFor = (email: string) => seed.documents.filter((d) => d.is_public || access.has(`${d.id}|${email}`)).map(toDoc);
const ada = docsFor("ada@gkblabs.com");
const grace = docsFor("grace@gkblabs.com");
const top = (q: string, docs = ada, context?: string) => ask(q, docs, templates, context).citedDocIds[0] ?? null;

test("every suggested question gets a cited answer for an admin", () => {
  for (const q of seed.suggested_questions) {
    const r = ask(q.question, ada, templates);
    assert.ok(r.confident && r.citedDocIds.length > 0, q.question);
  }
});

test("questions land on the right document", () => {
  const expected: Record<string, string> = {
    "How do I deploy to production?": "d1", "What caused the Redis outage?": "d4", "How does auth / SSO work?": "d3",
    "What are the code review guidelines?": "d8", "How does on-call escalation work?": "d9", "What's the API rate limit?": "d11",
    "How do database migrations work?": "d13", "What's on the Q3 roadmap?": "d10", "What did pilot users say in interviews?": "d12",
    "What's the PTO policy?": "d21", "How does the performance review cycle work?": "d23", "What's the parental leave policy?": "d25",
    "How does expense reimbursement work?": "d26", "How does vendor contract approval work?": "d28", "What's the external pricing?": "d34",
    "What's the Q3 marketing calendar?": "d31", "What's the data retention policy?": "d37", "What's the company mission?": "d41",
    "How do I roll back?": "d2", "How many vacation days do I get?": "d21",
  };
  const extra = Object.fromEntries(
    seed.answer_templates.slice(0, 34).flatMap((t) => {
      const doc = t.source_ids[0];
      return [[doc, doc]];
    })
  );
  const wrong = Object.entries(expected).filter(([q, id]) => top(q) !== id).map(([q, id]) => `${q} -> ${top(q)}, expected ${id}`);
  assert.deepEqual(wrong, []);
  assert.equal(Object.keys(extra).length, 34);
});

test("each newer document answers its own suggested question", async () => {
  const { EXTRA_DOCS } = await import("../lib/server/seed/extra");
  const wrong = EXTRA_DOCS.filter((d) => d.question && top(d.question) !== d.id).map((d) => `${d.question} -> ${top(d.question!)}, expected ${d.id}`);
  assert.deepEqual(wrong, []);
});

test("unknown topics get no answer instead of a guess", () => {
  for (const q of ["What is the wifi password?", "Can I bring my dog to the office?", "Who won the world cup?", "Is there a parking garage?", "???"]) {
    const r = ask(q, ada, templates);
    assert.equal(r.answer, null, `${q} -> ${r.citedDocIds}`);
  }
});

test("restricted content never reaches someone without access", () => {
  assert.equal(ask("How do I deploy to production?", grace, templates).answer, null);
  const allowed = new Set(grace.map((d) => d.id));
  for (const q of seed.suggested_questions) {
    const r = ask(q.question, grace, templates);
    for (const id of [...r.citedDocIds, ...r.results.map((x) => x.doc.id), ...search(q.question, grace).map((x) => x.doc.id)]) {
      assert.ok(allowed.has(id), `${q.question} exposed ${id}`);
    }
  }
});

test("a curated answer is withheld if even one of its sources is hidden", () => {
  const partial = ada.filter((d) => d.id !== "d2"); // the deploy answer cites d1 and d2
  const r = ask("How do I deploy to production?", partial, templates);
  assert.ok(!r.citedDocIds.includes("d2"));
  assert.ok(!(r.answer ?? "").includes("last known-good build"));
});

test("a follow-up can use the previous question, but a new topic is not dragged back", () => {
  assert.equal(top("What about the backup plan?", ada, "How do I deploy to production?"), "d48");
  assert.equal(top("wifi password", ada, "How do I deploy to production?"), null);
});

test("citations in every curated answer point at a real source", () => {
  const ids = new Set(seed.documents.map((d) => d.id));
  for (const t of templates) {
    assert.ok(t.docIds.every((id) => ids.has(id)), t.answer);
    for (const [, n] of t.answer.matchAll(/\[(\d+)\]/g)) assert.ok(Number(n) <= t.docIds.length, t.answer);
  }
});
