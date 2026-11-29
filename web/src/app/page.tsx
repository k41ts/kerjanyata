"use client";

import { useRouter } from "next/navigation";
import { ArrowIcon, Avatar, DemoBanner, Logo } from "@/components/ui";
import { PROFILES } from "@/lib/repo/seed";
import { useStore } from "@/lib/repo/store";

const STEPS = [
  ["Pilih template", "Pemilik usaha memilih tugas kecil, mis. daftar harga."],
  ["Brief jadi otomatis", "Lengkap dengan kriteria hasil & fee minimum."],
  ["Mahasiswa mengklaim", "Hanya mahasiswa terverifikasi email kampus."],
  ["Cek pakai rubrik", "Pemilik mencentang kriteria, lalu konfirmasi."],
  ["Bukti kerja publik", "Mahasiswa dapat proof card yang bisa dibagikan."],
];

export default function Landing() {
  const login = useStore((s) => s.login);
  const reset = useStore((s) => s.reset);
  const router = useRouter();

  const go = (id: string, role: string) => {
    login(id);
    router.push(role === "owner" ? "/owner" : "/student");
  };

  return (
    <>
      <DemoBanner />
      <main className="mx-auto grid w-full max-w-6xl flex-1 gap-10 px-5 pb-12 pt-8 md:px-8 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,0.85fr)] lg:gap-16 lg:pt-14">
        <div>
          <Logo className="text-2xl" />
          <h1 className="mt-6 max-w-[18ch] text-balance text-[1.9rem] font-extrabold leading-[1.12] tracking-tight md:text-[2.6rem] lg:mt-12 lg:text-[3.1rem]">
            Tugas kecil dari UMKM sekitar kampus. Dikerjakan mahasiswa. <span className="text-green">Terbukti nyata.</span>
          </h1>
          <p className="mt-4 max-w-[52ch] text-[0.95rem] leading-relaxed text-muted md:text-lg">
            Pemilik usaha dapat hasil dengan harga pasti. Mahasiswa dapat klien pertama dan bukti kerja yang dikonfirmasi pemilik usaha.
          </p>

          <ol className="mt-8 grid gap-x-8 gap-y-4 sm:grid-cols-2 lg:mt-12">
            {STEPS.map(([t, d], i) => (
              <li key={t} className="flex gap-3">
                <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-ink text-xs font-bold text-cream">{i + 1}</span>
                <div>
                  <p className="text-sm font-bold">{t}</p>
                  <p className="text-sm text-muted">{d}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>

        <section className="lg:self-start lg:rounded-2xl lg:border lg:border-line lg:bg-paper lg:p-6 lg:shadow-[0_12px_32px_-16px_rgba(29,38,33,0.18)]" aria-labelledby="demo-heading">
          <h2 id="demo-heading" className="text-lg font-extrabold">Coba demo sebagai</h2>
          <p className="mt-1 text-sm text-muted">Pilih persona. Bisa diganti kapan saja lewat tombol di kanan atas.</p>
          <div className="mt-4 space-y-2">
            {PROFILES.map((p) => (
              <button key={p.id} onClick={() => go(p.id, p.role)} className="card group flex w-full items-center gap-3 px-4 py-3 text-left transition-colors hover:border-green lg:bg-cream/40">
                <Avatar initials={p.avatar} tone={p.role === "owner" ? "marigold" : "green"} />
                <div className="min-w-0">
                  <p className="font-bold">{p.role === "owner" ? p.businessName : p.name}</p>
                  <p className="text-xs text-muted">
                    {p.role === "owner" ? `Pemilik usaha · ${p.businessType}` : `Mahasiswa tahun ${p.year} · ${p.campus}`}
                  </p>
                </div>
                <span className="ml-auto text-muted transition-transform group-hover:translate-x-0.5 group-hover:text-green"><ArrowIcon /></span>
              </button>
            ))}
          </div>
          <button onClick={() => { reset(); }} className="mt-4 text-xs font-semibold text-muted underline underline-offset-2 hover:text-ink">
            Reset data demo
          </button>
        </section>
      </main>
    </>
  );
}
