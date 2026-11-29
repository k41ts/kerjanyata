import type { TaskStatus } from "@/lib/domain/types";

const STEPS: { key: TaskStatus[]; label: string }[] = [
  { key: ["OPEN"], label: "Dipasang" },
  { key: ["CLAIMED", "REVISION_REQUESTED"], label: "Dikerjakan" },
  { key: ["SUBMITTED"], label: "Dicek" },
  { key: ["CONFIRMED"], label: "Terkonfirmasi" },
];

export function Timeline({ status }: { status: TaskStatus }) {
  const idx = STEPS.findIndex((s) => s.key.includes(status));
  return (
    <ol className="flex items-center gap-1" aria-label="Status tugas">
      {STEPS.map((s, i) => (
        <li key={s.label} className="flex flex-1 flex-col items-center gap-1">
          <span className={`h-1.5 w-full rounded-full ${i <= idx ? "bg-green" : "bg-line"}`} />
          <span className={`text-[10px] font-semibold ${i <= idx ? "text-green" : "text-muted"}`}>{s.label}</span>
        </li>
      ))}
    </ol>
  );
}
