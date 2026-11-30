import { addDays, buildBrief, feeBand } from "../domain/brief";
import { getTemplate } from "../domain/templates";
import type { Profile, ProofCard, Task } from "../domain/types";

// All people and businesses below are FICTIONAL demo data.
export const PROFILES: Profile[] = [
  { id: "o1", role: "owner", name: "Bu Sari", businessName: "Warung Bu Sari", businessType: "Warung makan", avatar: "BS" },
  { id: "o2", role: "owner", name: "Pak Joko", businessName: "Laundry Kilat", businessType: "Laundry kiloan", avatar: "PJ" },
  { id: "o3", role: "owner", name: "Bu Rina", businessName: "Fotokopi Syahdan", businessType: "Fotokopi & print", avatar: "BR" },
  { id: "s1", role: "student", name: "Dimas Pratama", campus: "Binus", year: 2, campusEmailVerified: true, avatar: "DP" },
  { id: "s2", role: "student", name: "Nadia Putri", campus: "Binus", year: 3, campusEmailVerified: true, avatar: "NP" },
];

export function getProfile(id: string | undefined): Profile | undefined {
  return PROFILES.find((p) => p.id === id);
}

function seedTask(
  id: string,
  ownerId: string,
  templateId: string,
  inputs: Record<string, string>,
  fee: number,
  createdDaysAgo: number,
  extra: Partial<Task> = {},
): Task {
  const t = getTemplate(templateId);
  const now = new Date();
  const created = addDays(now, -createdDaysAgo);
  return {
    id,
    ownerId,
    templateId,
    inputs,
    brief: buildBrief(t, inputs, fee, addDays(now, t.defaultDeadlineDays - createdDaysAgo + 2)),
    status: "OPEN",
    submissions: [],
    reviews: [],
    revisionCount: 0,
    paid: false,
    createdAt: created,
    isSeed: true,
    ...extra,
  };
}

function confirmedExtra(studentId: string, file: string, slug: string, criteriaIds: string[], daysAgo: number): Partial<Task> {
  const when = addDays(new Date(), -daysAgo);
  return {
    status: "CONFIRMED",
    studentId,
    claimedAt: when,
    paid: true,
    proofSlug: slug,
    submissions: [{ id: `${slug}-sub`, files: [file], note: "Sudah sesuai brief.", version: 1, createdAt: when }],
    reviews: [
      {
        submissionId: `${slug}-sub`,
        checked: Object.fromEntries(criteriaIds.map((c) => [c, true])),
        decision: "CONFIRM",
        createdAt: when,
      },
    ],
  };
}

export function seedTasks(): Task[] {
  return [
    seedTask("seed-poster-sari", "o1", "t2-poster", {
      business: "Warung Bu Sari",
      message: "Paket hemat mahasiswa: nasi + ayam + es teh Rp18.000",
      period: "1–31 Desember",
      contact: "Jl. Kemanggisan gang 3 · WA 0812-xxxx",
      use: "Cetak A4 + story WhatsApp",
    }, 75000, 1),
    seedTask("seed-wa-joko", "o2", "t4-wa-catalog", {
      business: "Laundry Kilat",
      items: "Cuci kering lipat /kg - 7000\nCuci setrika /kg - 9000\nBedcover - 25000\nSepatu - 30000",
      visit: "Sore setelah jam 3",
    }, 80000, 2),
    seedTask("seed-ig-rina", "o3", "t5-ig-feed", {
      business: "Fotokopi Syahdan",
      handle: "@fotokopisyahdan",
      topics: "Jilid skripsi kilat\nPromo print warna\nJam buka saat UAS",
      tone: "Ceria",
    }, 120000, 1),
    seedTask("seed-gbp-joko", "o2", "t3-gbp", {
      business: "Laundry Kilat",
      address: "Jl. Kemanggisan Ilir, Jakarta",
      hours: "Setiap hari 07.00–21.00",
      phone: "0812-xxxx",
    }, 100000, 20, confirmedExtra("s2", "/samples/gbp.svg", "nadia-gbp-laundry", ["c1", "c2", "c3", "c4", "c5"], 14)),
    seedTask("seed-poster-rina", "o3", "t2-poster", {
      business: "Fotokopi Syahdan",
      message: "Print skripsi 10% lebih murah",
      period: "Musim sidang",
      contact: "Jl. K.H. Syahdan 10",
      use: "Cetak A4 saja",
    }, 75000, 30, confirmedExtra("s2", "/samples/poster.svg", "nadia-poster-fotokopi", ["c1", "c2", "c3", "c4"], 25)),
  ];
}

export function proofFromTask(task: Task, showBusinessName: boolean): ProofCard {
  const t = getTemplate(task.templateId);
  const last = task.reviews[task.reviews.length - 1];
  const files = task.submissions[task.submissions.length - 1]?.files ?? [];
  return {
    slug: task.proofSlug!,
    taskId: task.id,
    studentId: task.studentId!,
    ownerId: task.ownerId,
    showBusinessName,
    templateTitle: t.title,
    briefTitle: task.brief.title,
    criteria: task.brief.criteria.map((c) => ({ text: c.text, required: c.required, met: !!last?.checked[c.id] })),
    files,
    feeBand: feeBand(task.brief.fee),
    confirmedAt: last?.createdAt ?? task.createdAt,
  };
}

export function seedProofCards(tasks: Task[]): ProofCard[] {
  return tasks.filter((t) => t.status === "CONFIRMED").map((t) => proofFromTask(t, t.ownerId === "o2"));
}
