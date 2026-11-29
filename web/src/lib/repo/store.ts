"use client";

import { useSyncExternalStore } from "react";
import { create } from "zustand";
import { persist } from "zustand/middleware";
import { addDays, buildBrief } from "../domain/brief";
import { assertPublishable, transition, TransitionError, type Action } from "../domain/task-machine";
import { getTemplate } from "../domain/templates";
import type { ProofCard, Task } from "../domain/types";
import { getProfile, proofFromTask, seedProofCards, seedTasks } from "./seed";

/**
 * Local repository for the semifinal prototype: data lives in the browser (localStorage).
 * The target build swaps this module for Supabase-backed server actions with the same calls.
 */
type Result = { ok: true; id?: string } | { ok: false; error: string };

interface State {
  currentUserId?: string;
  tasks: Task[];
  proofCards: ProofCard[];
  login: (id: string) => void;
  logout: () => void;
  reset: () => void;
  publish: (templateId: string, inputs: Record<string, string>, fee: number, deadline: string) => Result;
  act: (taskId: string, action: Action) => Result;
  setProofVisibility: (slug: string, show: boolean) => void;
}

const uid = () => Math.random().toString(36).slice(2, 10);
const today = () => new Date().toISOString().slice(0, 10);

function initial() {
  const tasks = seedTasks();
  return { tasks, proofCards: seedProofCards(tasks) };
}

export const useStore = create<State>()(
  persist(
    (set, get) => ({
      ...initial(),
      currentUserId: undefined,
      login: (id) => set({ currentUserId: id }),
      logout: () => set({ currentUserId: undefined }),
      reset: () => set({ ...initial(), currentUserId: get().currentUserId }),

      publish: (templateId, inputs, fee, deadline) => {
        const me = getProfile(get().currentUserId);
        if (!me || me.role !== "owner") return { ok: false, error: "Masuk sebagai pemilik usaha dulu" };
        try {
          assertPublishable(templateId, fee, deadline, today());
        } catch (e) {
          return { ok: false, error: (e as Error).message };
        }
        const task: Task = {
          id: uid(),
          ownerId: me.id,
          templateId,
          inputs,
          brief: buildBrief(getTemplate(templateId), inputs, fee, deadline),
          status: "OPEN",
          submissions: [],
          reviews: [],
          revisionCount: 0,
          paid: false,
          createdAt: today(),
        };
        set({ tasks: [task, ...get().tasks] });
        return { ok: true, id: task.id };
      },

      act: (taskId, action) => {
        const me = getProfile(get().currentUserId);
        const task = get().tasks.find((t) => t.id === taskId);
        if (!me || !task) return { ok: false, error: "Tugas tidak ditemukan" };
        try {
          const next = transition(task, action, me);
          const tasks = get().tasks.map((t) => (t.id === taskId ? next : t));
          const proofCards =
            action.type === "confirm" ? [proofFromTask(next, false), ...get().proofCards] : get().proofCards;
          set({ tasks, proofCards });
          return { ok: true, id: next.proofSlug };
        } catch (e) {
          if (e instanceof TransitionError) return { ok: false, error: e.message };
          throw e;
        }
      },

      setProofVisibility: (slug, show) =>
        set({ proofCards: get().proofCards.map((p) => (p.slug === slug ? { ...p, showBusinessName: show } : p)) }),
    }),
    { name: "kerjanyata-demo-v1" },
  ),
);

/** Avoids hydration mismatch: render data only after the persisted store has loaded. */
const noopSubscribe = () => () => {};
export function useHydrated(): boolean {
  return useSyncExternalStore(noopSubscribe, () => true, () => false);
}

export { uid, today, addDays };
