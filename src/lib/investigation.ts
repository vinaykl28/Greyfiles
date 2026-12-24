"use client";

import { useSyncExternalStore } from "react";
import { track } from "./track";

/**
 * Visitor "case file": a personal investigator ID plus six discoveries hidden
 * across the site. Stored only in localStorage — no personal data leaves the device.
 */

export type ClueId = "call" | "lamps" | "cctv" | "uv" | "thread" | "minicase";

export const CLUES: {
  id: ClueId;
  label: string;
  hint: string;
  section: string;
}[] = [
  { id: "call", label: "Took the anonymous call", hint: "You skipped a call. Callers rarely ring twice.", section: "top" },
  { id: "lamps", label: "Watched the 13th lamp go out", hint: "Count every lamp in the prayer room.", section: "thirteenth-thread" },
  { id: "cctv", label: "Found the missing minutes", hint: "CAM-04 isn't telling you everything.", section: "blue-folder" },
  { id: "uv", label: "Read what was redacted", hint: "A black bar is not the end of a sentence.", section: "blue-folder" },
  { id: "thread", label: "Tied your own red thread", hint: "The board needs your theory, not ours.", section: "suspects" },
  { id: "minicase", label: "Closed a file against the clock", hint: "Three minutes. One verdict.", section: "mini-case" },
];

export interface InvestigationState {
  investigatorId: string;
  found: ClueId[];
  visits: number;
  ready: boolean;
}

const KEY = "greyfiles:investigation:v1";
const SERVER_STATE: InvestigationState = { investigatorId: "", found: [], visits: 0, ready: false };

let state: InvestigationState = SERVER_STATE;
let initialised = false;
const listeners = new Set<() => void>();

function emit() {
  listeners.forEach((l) => l());
}

function persist() {
  try {
    localStorage.setItem(
      KEY,
      JSON.stringify({ investigatorId: state.investigatorId, found: state.found, visits: state.visits })
    );
  } catch {
    // storage disabled (private mode) — the hunt still works for this session
  }
}

function makeId(): string {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  let s = "";
  for (let i = 0; i < 4; i++) s += chars[Math.floor(Math.random() * chars.length)];
  return `GF-${s}`;
}

export function initInvestigation() {
  if (initialised || typeof window === "undefined") return;
  initialised = true;
  let saved: Partial<InvestigationState> = {};
  try {
    saved = JSON.parse(localStorage.getItem(KEY) ?? "{}");
  } catch {
    saved = {};
  }
  const valid = new Set(CLUES.map((c) => c.id));
  state = {
    investigatorId: saved.investigatorId || makeId(),
    found: Array.isArray(saved.found) ? saved.found.filter((f): f is ClueId => valid.has(f)) : [],
    visits: (saved.visits ?? 0) + 1,
    ready: true,
  };
  persist();
  emit();
}

export function markFound(id: ClueId) {
  if (!state.ready || state.found.includes(id)) return;
  state = { ...state, found: [...state.found, id] };
  persist();
  emit();
  track("clue_found", { clue: id, total: state.found.length });
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function useInvestigation(): InvestigationState {
  return useSyncExternalStore(
    subscribe,
    () => state,
    () => SERVER_STATE
  );
}
