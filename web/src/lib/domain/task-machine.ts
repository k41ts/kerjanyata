import type { Profile, Review, Submission, Task } from "./types";
import { getTemplate } from "./templates";

export class TransitionError extends Error {}

export type Action =
  | { type: "claim"; now: string }
  | { type: "release" }
  | { type: "cancel" }
  | { type: "submit"; submission: Submission }
  | { type: "requestRevision"; review: Review }
  | { type: "confirm"; review: Review; proofSlug: string }
  | { type: "markPaid" };

function fail(msg: string): never {
  throw new TransitionError(msg);
}

/** Checks the publish guards (fee ≥ template minimum, deadline in the future). */
export function assertPublishable(templateId: string, fee: number, deadline: string, today: string): void {
  const t = getTemplate(templateId);
  if (!Number.isFinite(fee) || fee < t.minFee) fail(`Fee minimum untuk tugas ini Rp${t.minFee.toLocaleString("id-ID")}`);
  if (deadline <= today) fail("Deadline minimal besok");
}

/** Pure state machine shared by the prototype and the target backend. Returns a new task. */
export function transition(task: Task, action: Action, actor: Profile): Task {
  const isOwner = actor.role === "owner" && actor.id === task.ownerId;
  const isClaimer = actor.role === "student" && actor.id === task.studentId;

  switch (action.type) {
    case "claim":
      if (actor.role !== "student") fail("Hanya mahasiswa yang bisa mengklaim");
      if (!actor.campusEmailVerified) fail("Verifikasi email kampus dulu");
      if (task.status !== "OPEN") fail("Tugas ini sudah diklaim orang lain");
      return { ...task, status: "CLAIMED", studentId: actor.id, claimedAt: action.now };

    case "release":
      if (!isClaimer || task.status !== "CLAIMED") fail("Tidak bisa melepas klaim");
      return { ...task, status: "OPEN", studentId: undefined, claimedAt: undefined };

    case "cancel":
      if (!isOwner || task.status !== "OPEN") fail("Hanya tugas OPEN milikmu yang bisa dibatalkan");
      return { ...task, status: "CANCELLED" };

    case "submit":
      if (!isClaimer) fail("Hanya mahasiswa yang mengklaim yang bisa submit");
      if (task.status !== "CLAIMED" && task.status !== "REVISION_REQUESTED") fail("Tugas tidak menunggu hasil");
      if (action.submission.files.length === 0) fail("Lampirkan minimal 1 file");
      return { ...task, status: "SUBMITTED", submissions: [...task.submissions, action.submission] };

    case "requestRevision":
      if (!isOwner || task.status !== "SUBMITTED") fail("Tidak bisa meminta revisi sekarang");
      if (task.revisionCount >= 1) fail("Revisi sudah dipakai (maks. 1)");
      if (!action.review.comment?.trim()) fail("Tulis apa yang perlu diperbaiki");
      return {
        ...task,
        status: "REVISION_REQUESTED",
        revisionCount: task.revisionCount + 1,
        reviews: [...task.reviews, action.review],
      };

    case "confirm": {
      if (!isOwner || task.status !== "SUBMITTED") fail("Tidak bisa konfirmasi sekarang");
      const missing = task.brief.criteria.filter((c) => c.required && !action.review.checked[c.id]);
      if (missing.length) fail(`${missing.length} kriteria wajib belum terpenuhi`);
      return { ...task, status: "CONFIRMED", reviews: [...task.reviews, action.review], proofSlug: action.proofSlug };
    }

    case "markPaid":
      if (!isOwner || task.status !== "CONFIRMED") fail("Tandai dibayar setelah konfirmasi");
      return { ...task, paid: true };
  }
}
