"use client";

import { Suspense } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useState } from "react";
import { BriefView } from "@/components/brief-view";
import { Timeline } from "@/components/timeline";
import { AppShell, ArrowIcon, Empty, ErrorNote, StatusBadge } from "@/components/ui";
import { getTemplate } from "@/lib/domain/templates";
import { getProfile } from "@/lib/repo/seed";
import { today, uid, useStore } from "@/lib/repo/store";

export default function Page() {
  return (
    <Suspense>
      <StudentTask />
    </Suspense>
  );
}

function StudentTask() {
  const { id } = useParams<{ id: string }>();
  const tasks = useStore((s) => s.tasks);
  const uidNow = useStore((s) => s.currentUserId);
  const act = useStore((s) => s.act);
  const task = tasks.find((t) => t.id === id);

  const [file, setFile] = useState<string>();
  const [note, setNote] = useState("");
  const [error, setError] = useState<string>();

  if (!task) return <AppShell back="/student"><Empty title="Tugas tidak ditemukan" /></AppShell>;

  const template = getTemplate(task.templateId);
  const owner = getProfile(task.ownerId);
  const isMine = task.studentId === uidNow;
  const lastReview = task.reviews[task.reviews.length - 1];

  function claim() {
    const r = act(task!.id, { type: "claim", now: today() });
    setError(r.ok ? undefined : r.error);
  }
  function submit() {
    const r = act(task!.id, {
      type: "submit",
      submission: { id: uid(), files: file ? [file] : [], note, version: task!.submissions.length + 1, createdAt: today() },
    });
    setError(r.ok ? undefined : r.error);
  }

  return (
    <AppShell title={template.title} back={isMine ? "/student/me" : "/student"}>
      <div className="space-y-4 lg:grid lg:grid-cols-[minmax(0,1fr)_minmax(0,420px)] lg:items-start lg:gap-8 lg:space-y-0">
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <StatusBadge status={task.status} />
          <span className="text-xs text-muted">{owner?.businessName} · {owner?.businessType}</span>
        </div>
        {isMine && <Timeline status={task.status} />}

        {task.status === "OPEN" && (
          <div className="space-y-2">
            <ErrorNote msg={error} />
            <button onClick={claim} className="btn btn-primary w-full">Klaim tugas ini</button>
            <p className="text-center text-xs text-muted">Setelah diklaim, tugas hilang dari papan mahasiswa lain.</p>
          </div>
        )}

        {!isMine && task.status !== "OPEN" && (
          <p className="rounded-xl bg-[#eee] px-4 py-3 text-sm text-muted">Tugas ini sudah diklaim mahasiswa lain.</p>
        )}

        {isMine && task.status === "REVISION_REQUESTED" && lastReview?.comment && (
          <p className="rounded-xl bg-red-soft px-4 py-3 text-sm text-red"><b>Pemilik minta revisi:</b> {lastReview.comment}</p>
        )}

        {isMine && (task.status === "CLAIMED" || task.status === "REVISION_REQUESTED") && (
          <section className="card space-y-3 px-4 py-4">
            <h2 className="font-extrabold">Kirim hasil</h2>
            <div>
              <p className="label">File hasil kerja</p>
              <p className="mb-2 text-[11px] text-muted">Simulasi upload: pilih file contoh. Versi final memakai Supabase Storage.</p>
              <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                {template.sampleFiles.map((f) => (
                  <button key={f} type="button" aria-pressed={file === f} onClick={() => setFile(f)} className={`overflow-hidden rounded-xl border-2 bg-white transition-colors ${file === f ? "border-green" : "border-line hover:border-muted"}`}>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={f} alt="File contoh" className="aspect-[3/4] w-full object-cover" />
                  </button>
                ))}
              </div>
            </div>
            <div>
              <label className="label" htmlFor="note">Catatan untuk pemilik</label>
              <textarea id="note" rows={2} className="field" placeholder="Mis. file sumber ada di link Canva" value={note} onChange={(e) => setNote(e.target.value)} />
            </div>
            <ErrorNote msg={error} />
            <button onClick={submit} className="btn btn-primary w-full">Kirim untuk dicek</button>
          </section>
        )}

        {isMine && task.status === "SUBMITTED" && (
          <p className="rounded-xl bg-[#efe5f7] px-4 py-3 text-sm font-semibold text-[#5a2f7a]">Terkirim. Menunggu pemilik mengecek dengan rubrik.</p>
        )}
        {isMine && task.status === "CONFIRMED" && task.proofSlug && (
          <Link href={`/p/${task.proofSlug}`} className="btn btn-primary w-full">Lihat proof card kamu <ArrowIcon /></Link>
        )}
      </div>
      <aside className="lg:sticky lg:top-24" aria-label="Brief tugas">
        <BriefView brief={task.brief} template={template} />
      </aside>
      </div>
    </AppShell>
  );
}
