import { describe, expect, it } from "vitest";
import { assertPublishable, transition, TransitionError } from "./task-machine";
import { buildBrief, countLines } from "./brief";
import { getTemplate } from "./templates";
import type { Profile, Task } from "./types";

const owner: Profile = { id: "o1", role: "owner", name: "Bu Sari", avatar: "BS" };
const otherOwner: Profile = { id: "o2", role: "owner", name: "Pak Joko", avatar: "PJ" };
const student: Profile = { id: "s1", role: "student", name: "Dimas", campusEmailVerified: true, avatar: "DP" };
const student2: Profile = { id: "s2", role: "student", name: "Nadia", campusEmailVerified: true, avatar: "NP" };
const unverified: Profile = { id: "s3", role: "student", name: "X", campusEmailVerified: false, avatar: "X" };

function newTask(): Task {
  const t = getTemplate("t1-price-list");
  const inputs = { business: "Warung Bu Sari", items: "Nasi - 15000\nTeh - 4000", size: "A4" };
  return {
    id: "task1",
    ownerId: "o1",
    templateId: t.id,
    inputs,
    brief: buildBrief(t, inputs, 75000, "2026-12-05"),
    status: "OPEN",
    submissions: [],
    reviews: [],
    revisionCount: 0,
    paid: false,
    createdAt: "2026-11-29",
  };
}
const sub = { id: "sub1", files: ["/samples/price-list.svg"], note: "", version: 1, createdAt: "x" };
const allChecked = { c1: true, c2: true, c3: true, c4: true };

describe("brief", () => {
  it("fills placeholders from owner inputs", () => {
    const b = newTask().brief;
    expect(b.criteria[0].text).toContain("Semua 2 item");
    expect(b.deliverables[0]).toContain("A4");
    expect(countLines("a\n\n b \n")).toBe(2);
  });
});

describe("publish guards", () => {
  it("rejects fee below the template minimum", () => {
    expect(() => assertPublishable("t1-price-list", 50000, "2026-12-05", "2026-11-29")).toThrow(TransitionError);
  });
  it("rejects a deadline that is not in the future", () => {
    expect(() => assertPublishable("t1-price-list", 75000, "2026-11-29", "2026-11-29")).toThrow(TransitionError);
  });
  it("accepts minimum fee and future deadline", () => {
    expect(() => assertPublishable("t1-price-list", 75000, "2026-11-30", "2026-11-29")).not.toThrow();
  });
});

describe("transitions", () => {
  it("runs the happy path to CONFIRMED", () => {
    let t = transition(newTask(), { type: "claim", now: "n" }, student);
    expect(t.status).toBe("CLAIMED");
    t = transition(t, { type: "submit", submission: sub }, student);
    expect(t.status).toBe("SUBMITTED");
    t = transition(t, { type: "confirm", proofSlug: "abc", review: { submissionId: "sub1", checked: allChecked, decision: "CONFIRM", createdAt: "n" } }, owner);
    expect(t.status).toBe("CONFIRMED");
    expect(t.proofSlug).toBe("abc");
    t = transition(t, { type: "markPaid" }, owner);
    expect(t.paid).toBe(true);
  });

  it("rejects a double claim and unverified students", () => {
    const t = transition(newTask(), { type: "claim", now: "n" }, student);
    expect(() => transition(t, { type: "claim", now: "n" }, student2)).toThrow("sudah diklaim");
    expect(() => transition(newTask(), { type: "claim", now: "n" }, unverified)).toThrow();
  });

  it("only the claimer can submit, only the owner can confirm", () => {
    let t = transition(newTask(), { type: "claim", now: "n" }, student);
    expect(() => transition(t, { type: "submit", submission: sub }, student2)).toThrow();
    t = transition(t, { type: "submit", submission: sub }, student);
    const review = { submissionId: "sub1", checked: allChecked, decision: "CONFIRM" as const, createdAt: "n" };
    expect(() => transition(t, { type: "confirm", proofSlug: "x", review }, otherOwner)).toThrow();
  });

  it("cannot confirm with an unchecked required criterion", () => {
    let t = transition(newTask(), { type: "claim", now: "n" }, student);
    t = transition(t, { type: "submit", submission: sub }, student);
    const review = { submissionId: "sub1", checked: { c1: true, c2: true, c3: true }, decision: "CONFIRM" as const, createdAt: "n" };
    expect(() => transition(t, { type: "confirm", proofSlug: "x", review }, owner)).toThrow("1 kriteria wajib");
  });

  it("allows exactly one revision", () => {
    let t = transition(newTask(), { type: "claim", now: "n" }, student);
    t = transition(t, { type: "submit", submission: sub }, student);
    const rev = { submissionId: "sub1", checked: {}, decision: "REVISE" as const, comment: "Harga teh salah", createdAt: "n" };
    t = transition(t, { type: "requestRevision", review: rev }, owner);
    expect(t.status).toBe("REVISION_REQUESTED");
    t = transition(t, { type: "submit", submission: { ...sub, id: "sub2", version: 2 } }, student);
    expect(() => transition(t, { type: "requestRevision", review: rev }, owner)).toThrow("maks. 1");
  });

  it("requires a comment for revision and files for submission", () => {
    let t = transition(newTask(), { type: "claim", now: "n" }, student);
    expect(() => transition(t, { type: "submit", submission: { ...sub, files: [] } }, student)).toThrow();
    t = transition(t, { type: "submit", submission: sub }, student);
    expect(() =>
      transition(t, { type: "requestRevision", review: { submissionId: "s", checked: {}, decision: "REVISE", comment: " ", createdAt: "n" } }, owner),
    ).toThrow();
  });
});
