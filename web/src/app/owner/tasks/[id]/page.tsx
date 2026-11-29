"use client";

import Link from "next/link";
import { useParams, useSearchParams } from "next/navigation";
import { Suspense, useState } from "react";
import { BriefView } from "@/components/brief-view";
import { Timeline } from "@/components/timeline";
import { AppShell, ArrowIcon, Avatar, Empty, ErrorNote, formatDate, StatusBadge, VerifiedBadge } from "@/components/ui";
import { getTemplate } from "@/lib/domain/templates";
import { getProfile } from "@/lib/repo/seed";
import { today, uid, useStore } from "@/lib/repo/store";

export default function Page() {
  return (
    <Suspense>
      <OwnerTask />
    </Suspense>
  );
}

function OwnerTask() {
  const { id } = useParams<{ id: string }>();
  const justPublished = useSearchParams().get("published") === "1";
  const tasks = useStore((s) => s.tasks);
  const proofCards = useStore((s) => s.proofCards);
  const uidNow = useStore((s) => s.currentUserId);
  const act = useStore((s) => s.act);
  const setVisibility = useStore((s) => s.setProofVisibility);
  const task = tasks.find((t) => t.id === id);

  const [checked, setChecked] = useState<Record<string, boolean>>({});
  const [comment, setComment] = useState("");
  const [error, setError] = useState<string>();

  if (!task || task.ownerId !== uidNow) {
    return <AppShell back="/owner"><Empty title="Tugas tidak ditemukan"><Link className="underline" href="/owner">Kembali</Link></Empty></AppShell>;
  }

  const template = getTemplate(task.templateId);
  const student = getProfile(task.studentId);
  const latest = task.submissions[task.submissions.length - 1];
  const lastReview = task.reviews[task.reviews.length - 1];
  const proof = proofCards.find((p) => p.slug === task.proofSlug);
  const requiredOk = task.brief.criteria.filter((c) => c.required).every((c) => checked[c.id]);

  function confirm() {
    const r = act(task!.id, { type: "confirm", proofSlug: uid(), review: { submissionId: latest.id, checked, decision: "CONFIRM", createdAt: today() } });
    setError(r.ok ? undefined : r.error);
  }
  function revise() {
    const r = act(task!.id, { type: "requestRevision", review: { submissionId: latest.id, checked, decision: "REVISE", comment, createdAt: today() } });
    setError(r.ok ? undefined : r.error);
  }

  return (
    <AppShell title={template.title} back="/owner">
      <div className="space-y-4 lg:grid lg:grid-cols-[minmax(0,1fr)_minmax(0,420px)] lg:items-start lg:gap-8 lg:space-y-0">
      <div className="space-y-4">
        {justPublished && task.status === "OPEN" && (
          <p className="rounded-xl bg-green-soft px-4 py-3 text-sm font-semibold text-green">Tugas terpasang. Mahasiswa di sekitar kampus sekarang bisa melihatnya.</p>
        )}
        <div className="flex items-center justify-between">
          <StatusBadge status={task.status} />
          <span className="text-xs text-muted">Dipasang {formatDate(task.createdAt)}</span>
        </div>
        <Timeline status={task.status} />

        {student && (
          <div className="card flex items-center gap-3 px-4 py-3">
            <Avatar initials={student.avatar} />
            <div>
              <p className="font-bold">{student.name}</p>
              <p className="text-xs text-muted">Mahasiswa tahun {student.year} · {student.campus}</p>
              <div className="mt-1"><VerifiedBadge /></div>
            </div>
          </div>
        )}

        {task.status === "SUBMITTED" && latest && (
          <section className="card space-y-4 px-4 py-4">
            <div>
              <h2 className="font-extrabold">Cek hasil kerja (versi {latest.version})</h2>
              {latest.note && <p className="mt-1 text-sm text-muted">“{latest.note}”</p>}
            </div>
            {latest.files.map((f) => (
              // eslint-disable-next-line @next/next/no-img-element
              <img key={f} src={f} alt="Hasil kerja mahasiswa" className="mx-auto w-full max-w-md rounded-xl border border-line bg-white" />
            ))}
            <fieldset className="space-y-2">
              <legend className="mb-1 text-sm font-bold">Centang yang sudah terpenuhi</legend>
              {task.brief.criteria.map((c) => (
                <label key={c.id} className="flex cursor-pointer gap-3 rounded-lg border border-line bg-white px-3 py-2.5 text-sm has-[:checked]:border-green has-[:checked]:bg-green-soft/50">
                  <input type="checkbox" className="mt-0.5 h-4 w-4 accent-[#1f6b4f]" checked={!!checked[c.id]} onChange={(e) => setChecked({ ...checked, [c.id]: e.target.checked })} />
                  <span>{c.text} {c.required ? <span className="text-[11px] font-bold text-red">wajib</span> : <span className="text-[11px] text-muted">opsional</span>}</span>
                </label>
              ))}
            </fieldset>
            <ErrorNote msg={error} />
            <button onClick={confirm} disabled={!requiredOk} className="btn btn-primary w-full">Konfirmasi hasil ✓</button>
            {!requiredOk && <p className="-mt-2 text-center text-xs text-muted">Semua kriteria wajib harus dicentang untuk konfirmasi</p>}
            {task.revisionCount < 1 ? (
              <div className="space-y-2 border-t border-line pt-4">
                <label className="label" htmlFor="comment">Atau minta revisi (1x)</label>
                <textarea id="comment" rows={2} className="field" placeholder="Mis. harga es teh seharusnya Rp4.000" value={comment} onChange={(e) => setComment(e.target.value)} />
                <button onClick={revise} className="btn btn-warn w-full">Minta revisi</button>
              </div>
            ) : (
              <p className="text-center text-xs text-muted">Revisi sudah dipakai.</p>
            )}
          </section>
        )}

        {task.status === "REVISION_REQUESTED" && lastReview?.comment && (
          <p className="rounded-xl bg-red-soft px-4 py-3 text-sm text-red"><b>Revisi diminta:</b> {lastReview.comment}</p>
        )}

        {task.status === "CONFIRMED" && proof && (
          <section className="card space-y-3 px-4 py-4">
            <h2 className="font-extrabold">Selesai dan terkonfirmasi</h2>
            {!task.paid ? (
              <>
                <p className="text-sm text-muted">Bayar {student?.name.split(" ")[0]} sesuai fee, lalu tandai di sini. <span className="text-xs">(Simulasi — pembayaran terjadi di luar aplikasi.)</span></p>
                <button onClick={() => { const r = act(task.id, { type: "markPaid" }); setError(r.ok ? undefined : r.error); }} className="btn btn-primary w-full">Tandai sudah dibayar</button>
              </>
            ) : (
              <p className="rounded-lg bg-green-soft px-3 py-2 text-sm font-semibold text-green">Fee sudah dibayar ✓</p>
            )}
            <label className="flex items-center justify-between gap-3 text-sm">
              <span>Tampilkan nama usaha saya di bukti kerja</span>
              <input type="checkbox" className="h-5 w-5 accent-[#1f6b4f]" checked={proof.showBusinessName} onChange={(e) => setVisibility(proof.slug, e.target.checked)} />
            </label>
            <Link href={`/p/${proof.slug}`} className="btn btn-ghost w-full">Lihat proof card <ArrowIcon /></Link>
          </section>
        )}

        {task.status === "OPEN" && (
          <p className="rounded-xl border border-dashed border-line px-4 py-3 text-sm text-muted">Menunggu mahasiswa mengklaim tugas ini.</p>
        )}
      </div>
      <aside className="lg:sticky lg:top-24" aria-label="Brief tugas">
        <BriefView brief={task.brief} template={template} />
      </aside>
      </div>
    </AppShell>
  );
}
