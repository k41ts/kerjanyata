"use client";

import { Suspense } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { DemoBanner, formatDate, Logo } from "@/components/ui";
import { getProfile } from "@/lib/repo/seed";
import { useHydrated, useStore } from "@/lib/repo/store";

export default function Page() {
  return (
    <Suspense>
      <ProofCardPage />
    </Suspense>
  );
}

function ProofCardPage() {
  const { slug } = useParams<{ slug: string }>();
  const hydrated = useHydrated();
  const cards = useStore((s) => s.proofCards);
  const tasks = useStore((s) => s.tasks);
  const card = cards.find((c) => c.slug === slug);

  if (!hydrated) return <><DemoBanner /><div className="mx-auto mt-10 w-[calc(100%-2rem)] max-w-4xl card h-96 animate-pulse" /></>;
  if (!card) {
    return (
      <>
        <DemoBanner />
        <main className="mx-auto w-full max-w-xl px-5 py-10 text-center">
          <p className="font-bold">Proof card tidak ditemukan</p>
          <p className="mt-2 text-sm text-muted">Di prototype, proof card baru hanya tersimpan di browser yang membuatnya. Versi final menyimpannya di database agar bisa dibuka siapa saja.</p>
          <Link href="/" className="mt-4 inline-block underline">Ke beranda</Link>
        </main>
      </>
    );
  }

  const paid = tasks.find((t) => t.id === card.taskId)?.paid;
  const student = getProfile(card.studentId);
  const owner = getProfile(card.ownerId);
  const task = tasks.find((t) => t.id === card.taskId);
  const hiddenName = !card.showBusinessName ? task?.inputs.business || owner?.businessName : undefined;
  const mask = (text: string) => (hiddenName ? text.split(hiddenName).join("usaha ini") : text);
  const metRequired = card.criteria.filter((c) => c.required && c.met).length;
  const totalRequired = card.criteria.filter((c) => c.required).length;

  return (
    <>
      <DemoBanner />
      <main className="mx-auto w-full max-w-4xl px-4 pb-10 pt-5 md:px-8 md:pt-10">
        <Logo className="text-lg" />

        <article className="card mt-4 overflow-hidden md:mt-6 md:shadow-[0_18px_40px_-24px_rgba(29,38,33,0.35)]">
          <div className="bg-green px-5 pb-5 pt-4 text-white md:px-8 md:pb-7 md:pt-6">
            <p className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#cfe6da]">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" aria-hidden><path d="M12 2l2.4 2.1 3.2-.3.8 3.1 2.7 1.8-1.3 2.9 1.3 2.9-2.7 1.8-.8 3.1-3.2-.3L12 22l-2.4-2.1-3.2.3-.8-3.1-2.7-1.8L4.2 12 2.9 9.1l2.7-1.8.8-3.1 3.2.3z" fill="#e9a23b" /><path d="M8 12.3l2.7 2.7L16 9.7" stroke="#1d2621" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" /></svg>
              Bukti kerja terverifikasi
            </p>
            <h1 className="mt-2 text-2xl font-extrabold leading-tight md:text-3xl md:tracking-tight">{card.templateTitle}</h1>
            <p className="mt-1 text-sm text-[#e3efe8]">
              oleh <b className="text-white">{student?.name}</b> · Mahasiswa tahun {student?.year}, {student?.campus}
            </p>
          </div>

          <div className="space-y-5 px-5 py-5 md:grid md:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] md:items-start md:gap-8 md:space-y-0 md:px-8 md:py-8">
            <div className="grid gap-2">
              {card.files.map((f) => (
                // eslint-disable-next-line @next/next/no-img-element
                <img key={f} src={f} alt={`Hasil kerja: ${card.templateTitle}`} className="w-full rounded-xl border border-line bg-white" />
              ))}
            </div>

            <div className="space-y-5">

            <section className="rounded-xl bg-green-soft/60 px-4 py-3">
              <p className="text-sm">
                Dikonfirmasi oleh <b>{card.showBusinessName ? owner?.businessName : "sebuah UMKM lokal"}</b>
                {card.showBusinessName && owner?.businessType ? ` (${owner.businessType})` : ""} pada <b>{formatDate(card.confirmedAt)}</b>
              </p>
              <p className="mt-1 text-xs text-muted">{metRequired}/{totalRequired} kriteria wajib terpenuhi · fee {card.feeBand}{paid ? " · sudah dibayar" : ""}</p>
            </section>

            <section>
              <h2 className="mb-2 text-sm font-bold">Rubrik yang dicek pemilik usaha</h2>
              <ul className="space-y-1.5 text-sm">
                {card.criteria.map((c) => (
                  <li key={c.text} className="flex gap-2">
                    <span className={`mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded text-[10px] font-bold ${c.met ? "bg-green text-white" : "bg-line text-muted"}`}>{c.met ? "✓" : "–"}</span>
                    <span className={c.met ? "" : "text-muted"}>{mask(c.text)}</span>
                  </li>
                ))}
              </ul>
            </section>

            <p className="border-t border-line pt-4 text-[11px] leading-relaxed text-muted">
              KerjaNyata memverifikasi bahwa mahasiswa ini terdaftar di kampusnya* dan bahwa pemilik usaha mengonfirmasi hasil kerja terhadap kriteria di atas. ID: {card.slug}
              <br />* Disimulasikan di prototype.
            </p>
            </div>
          </div>
        </article>
      </main>
    </>
  );
}
