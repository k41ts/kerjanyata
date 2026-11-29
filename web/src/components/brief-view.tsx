import { rupiah } from "@/lib/domain/brief";
import type { Brief, TaskTemplate } from "@/lib/domain/types";
import { formatDate } from "./ui";

export function BriefView({ brief, template }: { brief: Brief; template: TaskTemplate }) {
  return (
    <article className="card overflow-hidden">
      <div className="border-b border-line bg-green-soft/60 px-4 py-3">
        <p className="text-xs font-bold uppercase tracking-wider text-green">Brief · {template.code}</p>
        <h2 className="text-lg font-extrabold leading-snug">{brief.title}</h2>
        <div className="mt-2 flex gap-4 text-sm">
          <span><span className="text-muted">Fee </span><b>{rupiah(brief.fee)}</b></span>
          <span><span className="text-muted">Deadline </span><b>{formatDate(brief.deadline)}</b></span>
        </div>
      </div>
      <div className="space-y-4 px-4 py-4">
        <section>
          <h3 className="mb-1.5 text-sm font-bold">Yang diserahkan</h3>
          <ul className="list-disc space-y-1 pl-5 text-sm">
            {brief.deliverables.map((d) => <li key={d}>{d}</li>)}
          </ul>
        </section>
        <section>
          <h3 className="mb-1.5 text-sm font-bold">Kriteria diterima (rubrik)</h3>
          <ul className="space-y-1.5 text-sm">
            {brief.criteria.map((c) => (
              <li key={c.id} className="flex gap-2">
                <span className="mt-0.5 h-4 w-4 shrink-0 rounded border border-line bg-white" aria-hidden />
                <span>{c.text} {c.required ? <span className="text-[11px] font-bold text-red">wajib</span> : <span className="text-[11px] text-muted">opsional</span>}</span>
              </li>
            ))}
          </ul>
        </section>
        <p className="rounded-lg bg-marigold-soft px-3 py-2 text-xs text-[#7a4d0e]">Termasuk 1x revisi. Pembayaran langsung ke mahasiswa setelah dikonfirmasi (di luar aplikasi selama pilot).</p>
      </div>
    </article>
  );
}
