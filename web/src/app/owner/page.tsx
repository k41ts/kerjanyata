"use client";

import Link from "next/link";
import { TaskCard } from "@/components/task-card";
import { AppShell, Empty } from "@/components/ui";
import { useStore } from "@/lib/repo/store";
import { getProfile } from "@/lib/repo/seed";

export default function OwnerHome() {
  const uidNow = useStore((s) => s.currentUserId);
  const all = useStore((s) => s.tasks);
  const me = getProfile(uidNow);
  const tasks = all.filter((t) => t.ownerId === uidNow);
  const needReview = tasks.filter((t) => t.status === "SUBMITTED");

  return (
    <AppShell>
      {!me || me.role !== "owner" ? (
        <Empty title="Masuk sebagai pemilik usaha dulu"><Link className="underline" href="/">Pilih persona</Link></Empty>
      ) : (
        <div className="space-y-5 md:space-y-8">
          <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
            <div>
              <p className="text-sm text-muted">Halo, {me.name}</p>
              <h1 className="text-xl font-extrabold md:text-3xl md:tracking-tight">{me.businessName}</h1>
            </div>
            <Link href="/owner/new" className="btn btn-primary w-full md:w-auto">+ Pasang tugas baru</Link>
          </div>

          {needReview.length > 0 && (
            <div className="rounded-xl bg-[#efe5f7] px-4 py-3 text-sm font-semibold text-[#5a2f7a]">
              {needReview.length} hasil kerja menunggu dicek
            </div>
          )}

          <section className="space-y-2.5 md:space-y-3">
            <h2 className="text-sm font-bold uppercase tracking-wider text-muted">Tugas saya · {tasks.length}</h2>
            {tasks.length === 0 ? (
              <Empty title="Belum ada tugas">Pilih salah satu dari 5 template. Selesai dalam 3 menit.</Empty>
            ) : (
              <div className="grid gap-2.5 md:grid-cols-2 md:gap-3 xl:grid-cols-3">
                {tasks.map((t) => <TaskCard key={t.id} task={t} href={`/owner/tasks/${t.id}`} />)}
              </div>
            )}
          </section>
        </div>
      )}
    </AppShell>
  );
}
