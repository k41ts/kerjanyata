"use client";

import Link from "next/link";
import { TaskCard } from "@/components/task-card";
import { AppShell, ArrowIcon, Empty, VerifiedBadge } from "@/components/ui";
import { getProfile } from "@/lib/repo/seed";
import { useStore } from "@/lib/repo/store";

export default function StudentBoard() {
  const uidNow = useStore((s) => s.currentUserId);
  const tasks = useStore((s) => s.tasks);
  const me = getProfile(uidNow);
  const open = tasks.filter((t) => t.status === "OPEN");
  const mine = tasks.filter((t) => t.studentId === uidNow && ["CLAIMED", "REVISION_REQUESTED"].includes(t.status));

  return (
    <AppShell>
      {!me || me.role !== "student" ? (
        <Empty title="Masuk sebagai mahasiswa dulu"><Link className="underline" href="/">Pilih persona</Link></Empty>
      ) : (
        <div className="space-y-5 md:space-y-8">
          <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
            <div>
              <p className="text-sm text-muted">Halo, {me.name.split(" ")[0]}</p>
              <h1 className="text-xl font-extrabold md:text-3xl md:tracking-tight">Tugas di sekitar {me.campus}</h1>
              <div className="mt-1.5"><VerifiedBadge /></div>
            </div>
            {mine.length > 0 && (
              <Link href="/student/me" className="flex items-center justify-between gap-3 rounded-xl bg-[#e5ecf7] px-4 py-3 text-sm font-semibold text-[#264a7a] transition-colors hover:bg-[#d9e3f3]">
                Kamu sedang mengerjakan {mine.length} tugas <ArrowIcon />
              </Link>
            )}
          </div>

          <section className="space-y-2.5 md:space-y-3">
            <h2 className="text-sm font-bold uppercase tracking-wider text-muted">Terbuka · {open.length}</h2>
            {open.length === 0 ? (
              <Empty title="Belum ada tugas terbuka">Cek lagi nanti. Tugas baru muncul saat UMKM memasangnya.</Empty>
            ) : (
              <div className="grid gap-2.5 md:grid-cols-2 md:gap-3 xl:grid-cols-3">
                {open.map((t) => <TaskCard key={t.id} task={t} href={`/student/tasks/${t.id}`} showOwner />)}
              </div>
            )}
          </section>
          <p className="text-[11px] text-muted">* Verifikasi email kampus disimulasikan di prototype ini.</p>
        </div>
      )}
    </AppShell>
  );
}
