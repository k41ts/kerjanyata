"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import type { TaskStatus } from "@/lib/domain/types";
import { getProfile } from "@/lib/repo/seed";
import { useHydrated, useStore } from "@/lib/repo/store";

const STATUS: Record<TaskStatus, { label: string; cls: string }> = {
  OPEN: { label: "Terbuka", cls: "bg-marigold-soft text-[#7a4d0e]" },
  CLAIMED: { label: "Dikerjakan", cls: "bg-[#e5ecf7] text-[#264a7a]" },
  SUBMITTED: { label: "Perlu dicek", cls: "bg-[#efe5f7] text-[#5a2f7a]" },
  REVISION_REQUESTED: { label: "Revisi", cls: "bg-red-soft text-red" },
  CONFIRMED: { label: "Terkonfirmasi", cls: "bg-green-soft text-green" },
  CANCELLED: { label: "Dibatalkan", cls: "bg-[#eee] text-muted" },
};

export function StatusBadge({ status }: { status: TaskStatus }) {
  const s = STATUS[status];
  return <span className={`inline-block shrink-0 whitespace-nowrap rounded-full px-2.5 py-0.5 text-xs font-semibold ${s.cls}`}>{s.label}</span>;
}

export function VerifiedBadge() {
  return (
    <span className="inline-flex items-center gap-1 rounded-full bg-green-soft px-2 py-0.5 text-[11px] font-semibold text-green" title="Simulasi: di versi final diverifikasi via email kampus">
      <svg width="12" height="12" viewBox="0 0 24 24" fill="none" aria-hidden><path d="M5 12.5l4.5 4.5L19 7.5" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" /></svg>
      Email kampus terverifikasi*
    </span>
  );
}

export function Avatar({ initials, tone = "green" }: { initials: string; tone?: "green" | "marigold" }) {
  return (
    <span className={`inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-xs font-bold ${tone === "green" ? "bg-green text-white" : "bg-marigold text-ink"}`}>
      {initials}
    </span>
  );
}

export function DemoBanner() {
  return (
    <div className="bg-ink px-4 py-1.5 text-center text-[11px] font-medium tracking-wide text-[#f3eadb]">
      PROTOTYPE · semua orang, usaha & data di sini simulasi
    </div>
  );
}

export function Logo({ className = "" }: { className?: string }) {
  return (
    <Link href="/" className={`font-extrabold tracking-tight ${className}`}>Kerja<span className="text-green">Nyata</span></Link>
  );
}

export function ArrowIcon({ dir = "right", size = 16 }: { dir?: "left" | "right"; size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden className="shrink-0">
      <path d={dir === "right" ? "M5 12h14M13 6l6 6-6 6" : "M15 5l-7 7 7 7"} stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

// One stroke style for all five task templates (T1–T5), replacing emoji.
const TEMPLATE_ICON: Record<string, string> = {
  T1: "M7 3h10v18l-2.5-1.5L12 21l-2.5-1.5L7 21zM10 8h4M10 12h4M10 16h2", // receipt / price list
  T2: "M4 10v4h3l6 4V6L7 10zM16.5 9a4 4 0 010 6M19 6.5a7.5 7.5 0 010 11", // megaphone / promo poster
  T3: "M12 21s-6.5-5.6-6.5-11a6.5 6.5 0 0113 0C18.5 15.4 12 21 12 21zM12 12.5a2.5 2.5 0 100-5 2.5 2.5 0 000 5z", // map pin
  T4: "M5 8h14l-1.2 11.2a1 1 0 01-1 .8H7.2a1 1 0 01-1-.8zM9 8V6.5a3 3 0 016 0V8", // shopping bag / catalog
  T5: "M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z", // feed grid
};

export function TemplateIcon({ code }: { code: string }) {
  return (
    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-line bg-cream text-green" aria-hidden>
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
        <path d={TEMPLATE_ICON[code] ?? TEMPLATE_ICON.T1} stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    </span>
  );
}

function navItems(role: "owner" | "student") {
  return role === "owner"
    ? [{ href: "/owner", label: "Tugas saya" }, { href: "/owner/new", label: "Tugas baru" }]
    : [{ href: "/student", label: "Cari tugas" }, { href: "/student/me", label: "Tugas & bukti saya" }];
}

export function AppShell({ children, title, back }: { children: React.ReactNode; title?: string; back?: string }) {
  const hydrated = useHydrated();
  const me = useStore((s) => getProfile(s.currentUserId));
  const logout = useStore((s) => s.logout);
  const router = useRouter();
  const path = usePathname();

  return (
    <>
      <DemoBanner />
      <header className="sticky top-0 z-10 border-b border-line bg-cream/95 backdrop-blur">
        <div className="mx-auto flex w-full max-w-6xl items-center gap-3 px-4 py-3 md:gap-8 md:px-8">
          {back && (
            <Link href={back} aria-label="Kembali" className="-ml-1 rounded-lg p-1 text-muted hover:text-ink md:hidden">
              <ArrowIcon dir="left" size={22} />
            </Link>
          )}
          <Logo className={`text-lg ${back ? "hidden md:inline" : ""}`} />
          {title && <p className="truncate text-base font-bold md:hidden">{title}</p>}
          {hydrated && me && (
            <nav className="hidden items-center gap-1 md:flex" aria-label="Navigasi utama">
              {navItems(me.role).map((it) => {
                const active = path === it.href;
                return (
                  <Link
                    key={it.href}
                    href={it.href}
                    aria-current={active ? "page" : undefined}
                    className={`rounded-lg px-3 py-2 text-sm font-semibold transition-colors ${active ? "bg-green-soft text-green" : "text-muted hover:bg-paper hover:text-ink"}`}
                  >
                    {it.label}
                  </Link>
                );
              })}
            </nav>
          )}
          <div className="ml-auto">
            {hydrated && me && (
              <button
                onClick={() => { logout(); router.push("/"); }}
                className="flex items-center gap-2 rounded-full border border-line bg-paper py-1 pl-1 pr-3 text-xs font-semibold transition-colors hover:border-green"
                title="Ganti persona"
              >
                <Avatar initials={me.avatar} tone={me.role === "owner" ? "marigold" : "green"} />
                <span className="max-w-[90px] truncate md:max-w-[180px]">{me.role === "owner" ? me.businessName : me.name.split(" ")[0]}</span>
                <span className="hidden text-muted md:inline">· Ganti persona</span>
              </button>
            )}
          </div>
        </div>
      </header>
      <main className="mx-auto w-full max-w-6xl flex-1 px-4 pb-28 pt-4 md:px-8 md:pb-16 md:pt-8">
        {title && (
          <div className="mb-6 hidden items-center gap-3 md:flex">
            {back && (
              <>
                <Link href={back} className="inline-flex items-center gap-1.5 rounded-lg text-sm font-semibold text-muted hover:text-ink">
                  <ArrowIcon dir="left" /> Kembali
                </Link>
                <span className="text-line" aria-hidden>/</span>
              </>
            )}
            <h1 className="text-2xl font-extrabold tracking-tight">{title}</h1>
          </div>
        )}
        {hydrated ? children : <Skeleton />}
      </main>
      {hydrated && me && <BottomNav role={me.role} path={path} />}
    </>
  );
}

function Skeleton() {
  return (
    <div className="grid gap-3 md:grid-cols-2">
      {[0, 1, 2, 3].map((i) => <div key={i} className="card h-24 animate-pulse" />)}
    </div>
  );
}

function BottomNav({ role, path }: { role: "owner" | "student"; path: string }) {
  return (
    <nav aria-label="Navigasi utama" className="fixed inset-x-0 bottom-0 z-10 grid grid-cols-2 border-t border-line bg-paper pb-[env(safe-area-inset-bottom)] md:hidden">
      {navItems(role).map((it) => {
        const active = path === it.href;
        return (
          <Link key={it.href} href={it.href} aria-current={active ? "page" : undefined} className={`py-3.5 text-center text-sm font-semibold ${active ? "text-green" : "text-muted"}`}>
            {it.label}
          </Link>
        );
      })}
    </nav>
  );
}

export function Empty({ title, children }: { title: string; children?: React.ReactNode }) {
  return (
    <div className="card px-5 py-8 text-center">
      <p className="font-bold">{title}</p>
      {children && <div className="mt-2 text-sm text-muted">{children}</div>}
    </div>
  );
}

export function ErrorNote({ msg }: { msg?: string }) {
  if (!msg) return null;
  return <p role="alert" className="rounded-lg bg-red-soft px-3 py-2 text-sm font-medium text-red">{msg}</p>;
}

export function formatDate(iso: string) {
  return new Date(iso + (iso.length === 10 ? "T00:00:00" : "")).toLocaleDateString("id-ID", { day: "numeric", month: "short", year: "numeric" });
}
