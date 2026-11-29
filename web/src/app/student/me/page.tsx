"use client";

import Link from "next/link";
import { useState } from "react";
import { TaskCard } from "@/components/task-card";
import { AppShell, Empty, formatDate } from "@/components/ui";
import { getProfile } from "@/lib/repo/seed";
import { useStore } from "@/lib/repo/store";

export default function StudentMe() {
  const uidNow = useStore((s) => s.currentUserId);
  const tasks = useStore((s) => s.tasks);
  const proofCards = useStore((s) => s.proofCards);
  const me = getProfile(uidNow);
  const [copied, setCopied] = useState<string>();
  const mine = tasks.filter((t) => t.studentId === uidNow && t.status !== "CONFIRMED");
  const cards = proofCards.filter((p) => p.studentId === uidNow);

  async function copy(slug: string) {
    await navigator.clipboard?.writeText(`${location.origin}/p/${slug}`).catch(() => {});
    setCopied(slug);
  }

  if (!me) return <AppShell><Empty title="Masuk dulu"><Link className="underline" href="/">Pilih persona</Link></Empty></AppShell>;

  return (
    <AppShell>
      <h1 className="mb-6 hidden text-3xl font-extrabold tracking-tight md:block">Tugas & bukti saya</h1>
      <div className="space-y-6 lg:grid lg:grid-cols-2 lg:items-start lg:gap-10 lg:space-y-0">
        <section className="space-y-2.5">
          <h2 className="text-sm font-bold uppercase tracking-wider text-muted">Sedang dikerjakan · {mine.length}</h2>
          {mine.length === 0 ? <Empty title="Belum ada">Klaim tugas dari papan tugas.</Empty> : mine.map((t) => <TaskCard key={t.id} task={t} href={`/student/tasks/${t.id}`} />)}
        </section>

        <section className="space-y-2.5">
          <h2 className="text-sm font-bold uppercase tracking-wider text-muted">Proof card saya · {cards.length}</h2>
          {cards.length === 0 ? (
            <Empty title="Belum ada bukti kerja">Selesaikan tugas pertamamu untuk mendapat proof card yang terverifikasi pemilik usaha.</Empty>
          ) : (
            cards.map((p) => (
              <div key={p.slug} className="card flex items-center gap-3 px-4 py-3 transition-colors hover:border-green">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={p.files[0]} alt="" className="h-14 w-11 rounded-md border border-line bg-white object-cover" />
                <div className="min-w-0 flex-1">
                  <Link href={`/p/${p.slug}`} className="block truncate font-bold hover:underline">{p.templateTitle}</Link>
                  <p className="text-xs text-muted">Dikonfirmasi {formatDate(p.confirmedAt)}</p>
                </div>
                <button onClick={() => copy(p.slug)} className="btn btn-ghost px-3 py-2 text-xs">{copied === p.slug ? "Tersalin ✓" : "Salin link"}</button>
              </div>
            ))
          )}
        </section>
      </div>
    </AppShell>
  );
}
