"use client";

import Link from "next/link";
import { rupiah } from "@/lib/domain/brief";
import { getTemplate } from "@/lib/domain/templates";
import type { Task } from "@/lib/domain/types";
import { getProfile } from "@/lib/repo/seed";
import { formatDate, StatusBadge, TemplateIcon } from "./ui";

export function TaskCard({ task, href, showOwner }: { task: Task; href: string; showOwner?: boolean }) {
  const t = getTemplate(task.templateId);
  const owner = getProfile(task.ownerId);
  return (
    <Link href={href} className="card block h-full px-4 py-3.5 transition-[border-color,box-shadow] hover:border-green hover:shadow-[0_8px_20px_-14px_rgba(29,38,33,0.35)]">
      <div className="flex items-start gap-3">
        <TemplateIcon code={t.code} />
        <div className="min-w-0 flex-1">
          <div className="flex items-start justify-between gap-2">
            <p className="font-bold leading-snug">{t.title}</p>
            <StatusBadge status={task.status} />
          </div>
          <p className="truncate text-sm text-muted">{showOwner ? `${owner?.businessName} · ${owner?.businessType}` : task.inputs.business}</p>
          <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted">
            <span className="tabular font-bold text-ink">{rupiah(task.brief.fee)}</span>
            <span>±{t.estHours[0]}–{t.estHours[1]} jam</span>
            <span>Deadline {formatDate(task.brief.deadline)}</span>
          </div>
        </div>
      </div>
    </Link>
  );
}
