"use client";

import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import { BriefView } from "@/components/brief-view";
import { AppShell, ArrowIcon, ErrorNote, TemplateIcon } from "@/components/ui";
import { addDays, buildBrief, rupiah, validateInputs } from "@/lib/domain/brief";
import { TEMPLATES, getTemplate } from "@/lib/domain/templates";
import { getProfile } from "@/lib/repo/seed";
import { useStore } from "@/lib/repo/store";

type Step = "pick" | "form" | "preview";

export default function NewTask() {
  const router = useRouter();
  const uidNow = useStore((s) => s.currentUserId);
  const publish = useStore((s) => s.publish);
  const me = getProfile(uidNow);

  const [step, setStep] = useState<Step>("pick");
  const [templateId, setTemplateId] = useState<string>();
  const [inputs, setInputs] = useState<Record<string, string>>({});
  const [fee, setFee] = useState(0);
  const [deadline, setDeadline] = useState("");
  const [error, setError] = useState<string>();

  const template = templateId ? getTemplate(templateId) : undefined;
  const brief = useMemo(
    () => (template ? buildBrief(template, inputs, fee, deadline) : undefined),
    [template, inputs, fee, deadline],
  );

  function pick(id: string) {
    const t = getTemplate(id);
    setTemplateId(id);
    setInputs({ business: me?.businessName ?? "", ...Object.fromEntries(t.fields.filter((f) => f.kind === "select").map((f) => [f.key, f.options![0]])) });
    setFee(t.minFee);
    setDeadline(addDays(new Date(), t.defaultDeadlineDays));
    setError(undefined);
    setStep("form");
  }

  function toPreview() {
    if (!template) return;
    const errs = validateInputs(template, inputs);
    if (fee < template.minFee) errs.unshift(`Fee minimum untuk tugas ini ${rupiah(template.minFee)}`);
    if (errs.length) return setError(errs[0]);
    setError(undefined);
    setStep("preview");
  }

  function doPublish() {
    if (!template) return;
    const r = publish(template.id, inputs, fee, deadline);
    if (!r.ok) return setError(r.error);
    router.push(`/owner/tasks/${r.id}?published=1`);
  }

  return (
    <AppShell title={step === "pick" ? "Pilih jenis tugas" : step === "form" ? template?.title : "Cek brief"} back="/owner">
      {step === "pick" && (
        <div className="space-y-2.5 md:space-y-4">
          <p className="text-sm text-muted md:text-base">Pilih tugas yang dibutuhkan. Brief, kriteria hasil, dan fee minimum dibuat otomatis.</p>
          <div className="grid gap-2.5 md:grid-cols-2 md:gap-3 lg:grid-cols-3">
          {TEMPLATES.map((t) => (
            <button key={t.id} onClick={() => pick(t.id)} className="card flex w-full items-start gap-3 px-4 py-3.5 text-left transition-[border-color,box-shadow] hover:border-green hover:shadow-[0_8px_20px_-14px_rgba(29,38,33,0.35)] md:py-4">
              <TemplateIcon code={t.code} />
              <div className="flex-1">
                <p className="font-bold">{t.title}</p>
                <p className="text-sm text-muted">{t.short}</p>
                <p className="mt-1.5 text-xs text-muted">
                  Mulai <span className="tabular font-bold text-ink">{rupiah(t.minFee)}</span> · ±{t.estHours[0]}–{t.estHours[1]} jam kerja
                </p>
              </div>
            </button>
          ))}
          </div>
        </div>
      )}

      {step === "form" && template && (
        <div className="lg:grid lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] lg:items-start lg:gap-10">
        <form className="space-y-4" onSubmit={(e) => { e.preventDefault(); toPreview(); }}>
          <button type="button" onClick={() => setStep("pick")} className="text-xs font-semibold text-muted underline">← Ganti template</button>
          {template.fields.map((f) => (
            <div key={f.key}>
              <label className="label" htmlFor={f.key}>{f.label}{f.required && " *"}</label>
              {f.kind === "textarea" ? (
                <textarea id={f.key} rows={5} className="field" placeholder={f.placeholder} value={inputs[f.key] ?? ""} onChange={(e) => setInputs({ ...inputs, [f.key]: e.target.value })} />
              ) : f.kind === "select" ? (
                <select id={f.key} className="field" value={inputs[f.key]} onChange={(e) => setInputs({ ...inputs, [f.key]: e.target.value })}>
                  {f.options!.map((o) => <option key={o}>{o}</option>)}
                </select>
              ) : (
                <input id={f.key} className="field" placeholder={f.placeholder} value={inputs[f.key] ?? ""} onChange={(e) => setInputs({ ...inputs, [f.key]: e.target.value })} />
              )}
            </div>
          ))}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="label" htmlFor="fee">Fee (Rp)</label>
              <input id="fee" type="number" inputMode="numeric" step={5000} className="field" value={fee || ""} onChange={(e) => setFee(Number(e.target.value))} />
              <p className="mt-1 text-[11px] text-muted">Minimum {rupiah(template.minFee)} — boleh lebih, tidak boleh kurang</p>
            </div>
            <div>
              <label className="label" htmlFor="deadline">Deadline</label>
              <input id="deadline" type="date" className="field" value={deadline} onChange={(e) => setDeadline(e.target.value)} />
            </div>
          </div>
          <ErrorNote msg={error} />
          <button className="btn btn-primary w-full">Lihat brief <ArrowIcon /></button>
        </form>
        {brief && (
          <aside className="hidden lg:sticky lg:top-24 lg:block" aria-label="Pratinjau brief">
            <p className="mb-2 text-sm font-semibold text-muted">Pratinjau langsung: begini brief yang dilihat mahasiswa</p>
            <BriefView brief={brief} template={template} />
          </aside>
        )}
        </div>
      )}

      {step === "preview" && brief && template && (
        <div className="mx-auto max-w-3xl space-y-4">
          <p className="text-sm text-muted">Ini yang akan dilihat mahasiswa. Kriteria bertanda <b>wajib</b> jadi checklist saat kamu mengecek hasil.</p>
          <BriefView brief={brief} template={template} />
          <ErrorNote msg={error} />
          <div className="grid grid-cols-2 gap-2">
            <button onClick={() => setStep("form")} className="btn btn-ghost">Ubah</button>
            <button onClick={doPublish} className="btn btn-primary">Pasang tugas</button>
          </div>
        </div>
      )}
    </AppShell>
  );
}
