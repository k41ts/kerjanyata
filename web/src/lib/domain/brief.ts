import type { Brief, TaskTemplate } from "./types";

export function countLines(s: string | undefined): number {
  return (s ?? "").split("\n").map((l) => l.trim()).filter(Boolean).length;
}

function fill(text: string, vars: Record<string, string>): string {
  return text.replace(/\{(\w+)\}/g, (_, k: string) => vars[k] ?? `{${k}}`);
}

export function addDays(from: Date, days: number): string {
  const d = new Date(from);
  d.setDate(d.getDate() + days);
  return d.toISOString().slice(0, 10);
}

/** Pure, deterministic: template + owner inputs → brief. No AI. */
export function buildBrief(
  template: TaskTemplate,
  inputs: Record<string, string>,
  fee: number,
  deadline: string,
): Brief {
  const vars: Record<string, string> = {
    ...inputs,
    itemCount: String(countLines(inputs.items)),
  };
  return {
    title: `${template.title} — ${inputs.business || "UMKM"}`,
    summary: template.short,
    deliverables: template.deliverables.map((d) => fill(d, vars)),
    criteria: template.criteria.map((c) => ({ ...c, text: fill(c.text, vars) })),
    fee,
    deadline,
  };
}

export function validateInputs(template: TaskTemplate, inputs: Record<string, string>): string[] {
  return template.fields
    .filter((f) => f.required && !(inputs[f.key] ?? "").trim())
    .map((f) => `${f.label} wajib diisi`);
}

export function feeBand(fee: number): string {
  if (fee <= 100000) return "Rp75–100rb";
  if (fee <= 150000) return "Rp100–150rb";
  return "> Rp150rb";
}

export function rupiah(n: number): string {
  return "Rp" + n.toLocaleString("id-ID");
}
