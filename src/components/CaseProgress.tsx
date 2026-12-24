"use client";

import React, { useEffect, useState } from "react";
import { Download, ShoppingBag, X } from "lucide-react";
import { CLUES, useInvestigation } from "@/lib/investigation";
import { downloadCard } from "@/lib/card";
import { track } from "@/lib/track";

const CLEARANCE_KEY = "greyfiles:clearance-shown";

export function CaseProgress({ onNavigate }: { onNavigate: (id: string) => void }) {
  const { investigatorId, found, ready } = useInvestigation();
  const [open, setOpen] = useState(false);
  const [dismissed, setDismissed] = useState(false);
  const [seenBefore] = useState(() => {
    try {
      return typeof window !== "undefined" && !!localStorage.getItem(CLEARANCE_KEY);
    } catch {
      return false;
    }
  });

  const total = CLUES.length;
  const showClearance = ready && found.length >= total && !seenBefore && !dismissed;

  useEffect(() => {
    if (!showClearance) return;
    try {
      localStorage.setItem(CLEARANCE_KEY, "1");
    } catch {
      // ignore
    }
    track("full_clearance");
  }, [showClearance]);

  if (!ready) return null;

  return (
    <>
      <div className="relative">
        <button
          key={found.length}
          type="button"
          onClick={() => setOpen((o) => !o)}
          aria-expanded={open}
          aria-label={`Case file ${investigatorId}: ${found.length} of ${total} clues found`}
          className={`inline-flex items-center gap-2 border-b border-line pb-0.5 font-mono text-xs text-bone/85 hover:text-bone hover:border-bone/60 transition-colors ${
            found.length > 0 ? "evidence-pop" : ""
          }`}
        >
          <span className="text-muted hidden sm:inline">{investigatorId}</span>
          <span className="text-lamp">
            {found.length}/{total}
          </span>
        </button>

        {open && (
          <div className="paper absolute right-0 top-full mt-3 w-[min(21rem,calc(100vw-2rem))] p-5 z-50 border border-pen/20">
            <div className="flex items-start justify-between border-b border-pen/15 pb-3 mb-3">
              <div>
                <div className="font-mono text-[10px] tracking-[0.18em] text-pen/60 uppercase">
                  Investigator File
                </div>
                <div className="font-mono text-sm font-medium text-pen mt-0.5">
                  {investigatorId}
                </div>
              </div>
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label="Close case file"
                className="p-1 text-pen/50 hover:text-pen"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <ul className="divide-y divide-pen/10">
              {CLUES.map((c) => {
                const done = found.includes(c.id);
                return (
                  <li key={c.id}>
                    <button
                      type="button"
                      onClick={() => {
                        setOpen(false);
                        onNavigate(c.section);
                      }}
                      className="w-full flex items-baseline gap-2.5 py-2 text-left hover:bg-pen/5 px-1 transition-colors"
                    >
                      <span className="font-mono text-[11px] text-ox shrink-0">
                        {done ? "✓" : "·"}
                      </span>
                      <span
                        className={`text-sm leading-snug ${
                          done ? "text-pen" : "text-pen/55 italic"
                        }`}
                      >
                        {done ? c.label : c.hint}
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>

            <p className="mt-3 pt-2.5 border-t border-pen/15 font-mono text-[10px] text-pen/60">
              Find all {total} to clear this file.
            </p>
          </div>
        )}
      </div>

      {showClearance && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Full clearance granted"
          className="fixed inset-0 z-[60] flex items-center justify-center bg-ink/90 backdrop-blur-sm p-5"
        >
          <div className="paper relative max-w-md w-full p-7 sm:p-9 text-left border border-pen/20">
            <div className="flex items-center justify-between mb-5">
              <span className="font-mono text-[11px] text-pen/60">
                FILE {investigatorId}
              </span>
              <span className="stamp text-ox text-[10px]">CLEARED</span>
            </div>

            <h3 className="font-serif text-4xl text-pen leading-tight mb-3">
              Full clearance.
            </h3>
            <p className="text-[16px] text-pen/80 leading-relaxed mb-7">
              You found everything this site was hiding. Most visitors never
              notice the call, the gap or the ink. What’s left isn’t on a
              screen—it’s on paper, in a sealed box.
            </p>

            <div className="flex flex-col gap-2.5">
              <button
                type="button"
                onClick={() => {
                  setDismissed(true);
                  onNavigate("checkout");
                }}
                className="inline-flex items-center justify-center gap-2 bg-pen text-paper font-mono text-xs tracking-widest px-5 py-3.5 hover:bg-ox transition-colors"
              >
                <ShoppingBag className="w-3.5 h-3.5" />
                OPEN A REAL CASE
              </button>
              <button
                type="button"
                onClick={() => {
                  track("share_card", { type: "clearance" });
                  downloadCard({
                    heading: "GREYFILES • FULL CLEARANCE",
                    title: `Investigator ${investigatorId} found all ${total} hidden clues.`,
                    lines: [
                      "THE CALL  •  THE 13TH LAMP  •  THE GAP",
                      "THE INK   •  THE THREAD     •  THE CLOCK",
                    ],
                    filename: `greyfiles-clearance-${investigatorId}.png`,
                  });
                }}
                className="inline-flex items-center justify-center gap-2 border border-pen/35 text-pen font-mono text-xs tracking-widest px-5 py-3 hover:border-pen transition-colors"
              >
                <Download className="w-3.5 h-3.5" />
                SAVE CLEARANCE CARD
              </button>
              <button
                type="button"
                onClick={() => setDismissed(true)}
                className="font-mono text-[11px] text-pen/60 hover:text-pen pt-2 text-center"
              >
                Keep looking around
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
