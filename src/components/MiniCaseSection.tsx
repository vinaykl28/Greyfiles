"use client";

import React, { useEffect, useState } from "react";
import { audioManager } from "@/lib/audio";
import { markFound, useInvestigation } from "@/lib/investigation";
import { downloadCard } from "@/lib/card";
import { track } from "@/lib/track";
import { SectionHead } from "./ui";

const MINI_CLUES = [
  {
    title: "Clue 01 · Tea Stall Receipt",
    body: "Dated 23:40. Two cutting chais billed to 'Driver Suresh' — who says he left Bellary at 21:00.",
  },
  {
    title: "Clue 02 · Watchman's Chalk Log",
    body: "The gate chalk tally shows 3 entries after midnight. The register lists only 2 trucks.",
  },
  {
    title: "Clue 03 · Padlock Tag",
    body: "Spare key #4 was signed out by Clerk Menon at 18:30 and never returned to the pegboard.",
  },
];

const OPTIONS = [
  { id: "suresh", label: "Driver Suresh acted alone" },
  { id: "menon", label: "Clerk Menon acted alone" },
  { id: "both", label: "Suresh and Menon worked together" },
];

interface Result {
  rank: string;
  timeUsed: number;
  accurate: boolean;
  debrief: string;
}

export function MiniCaseSection() {
  const { investigatorId } = useInvestigation();
  const [started, setStarted] = useState(false);
  const [secondsLeft, setSecondsLeft] = useState(180);
  const [selected, setSelected] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [result, setResult] = useState<Result | null>(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!started || result || secondsLeft <= 0) return;
    const id = window.setTimeout(() => {
      if (secondsLeft <= 1) {
        setSecondsLeft(0);
        setResult({
          rank: "Out of Time",
          timeUsed: 180,
          accurate: false,
          debrief:
            "The clock won this round. Real investigators get a second look — so do you.",
        });
        track("mini_case_timeout");
      } else {
        setSecondsLeft(secondsLeft - 1);
      }
    }, 1000);
    return () => window.clearTimeout(id);
  }, [started, secondsLeft, result]);

  const fmt = (sec: number) =>
    `${String(Math.floor(sec / 60)).padStart(2, "0")}:${String(sec % 60).padStart(2, "0")}`;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selected || submitting) return;
    setSubmitting(true);
    try {
      const res = await fetch("/api/mini-case", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ choice: selected, timeUsed: 180 - secondsLeft }),
      });
      if (!res.ok) throw new Error("bad response");
      const data = (await res.json()) as Result;
      audioManager.playTactile("chime");
      markFound("minicase");
      track("mini_case_complete", {
        rank: data.rank,
        accurate: data.accurate,
        seconds: data.timeUsed,
      });
      setResult(data);
    } catch {
      // keep form so visitor can retry
    } finally {
      setSubmitting(false);
    }
  };

  const handleReset = () => {
    audioManager.playTactile("click");
    setStarted(false);
    setSecondsLeft(180);
    setSelected("");
    setResult(null);
    setCopied(false);
  };

  const shareText = result
    ? `I closed a GREYFILES case file in ${result.timeUsed}s and ranked "${result.rank}". You get 3 minutes. Take the call:`
    : "";

  const handleShare = async () => {
    if (!result) return;
    track("share_card", { type: "rank", rank: result.rank });
    const url = typeof window !== "undefined" ? window.location.origin : "";
    try {
      if (navigator.share) {
        await navigator.share({ title: "GREYFILES", text: shareText, url });
        return;
      }
      await navigator.clipboard.writeText(`${shareText} ${url}`);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      // user cancelled share sheet
    }
  };

  return (
    <section
      id="mini-case"
      className="relative bg-ink py-20 sm:py-28 px-5 sm:px-10"
    >
      <div className="max-w-5xl mx-auto">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div className="flex-1">
            <SectionHead
              fileRef="FREE MINI CASE · 3 MINUTES"
              page="PAGE 04"
              title="Think you'd crack a real case?"
              lede="3 clues, 3 minutes, zero spoilers from our boxes. Beat the clock and flex your rank."
            />
          </div>
          <div
            className="mb-12 sm:mb-16 border border-line px-5 py-3 text-right"
            aria-live="polite"
          >
            <div className="label">Time left</div>
            <div
              className={`font-mono text-2xl mt-0.5 ${
                secondsLeft <= 30 ? "text-ox" : "text-lamp"
              }`}
            >
              {fmt(secondsLeft)}
            </div>
          </div>
        </div>

        {!started && !result && (
          <div className="border-t border-b border-line py-10 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
            <p className="text-lg text-bone/80 max-w-lg leading-relaxed">
              <span className="text-lamp">File 000: The Bellary Godown.</span>{" "}
              A truck too many passed the gate last night. Read the three slips
              and file your verdict before the clock hits zero.
            </p>
            <button
              type="button"
              onClick={() => {
                audioManager.playTactile("click");
                setStarted(true);
                track("mini_case_start");
              }}
              className="shrink-0 border border-bone/70 bg-bone text-ink hover:bg-lamp hover:border-lamp font-mono text-xs tracking-[0.16em] uppercase px-7 py-3.5 transition-colors"
            >
              Start 3-Min Challenge →
            </button>
          </div>
        )}

        {started && !result && (
          <form onSubmit={handleSubmit} className="space-y-8">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              {MINI_CLUES.map((clue) => (
                <div
                  key={clue.title}
                  className="paper p-5 border border-pen/20 space-y-2"
                >
                  <div className="font-mono text-[11px] text-ox">{clue.title}</div>
                  <p className="text-[15px] text-pen/85 leading-relaxed">
                    {clue.body}
                  </p>
                </div>
              ))}
            </div>

            <fieldset className="border-t border-b border-line py-6 space-y-4">
              <legend className="label px-1">Who got the third truck in?</legend>
              <div className="divide-y divide-line border-b border-line">
                {OPTIONS.map((opt) => (
                  <label
                    key={opt.id}
                    className={`flex items-center gap-3.5 py-3.5 px-2 cursor-pointer transition-colors ${
                      selected === opt.id
                        ? "bg-lamp/10 text-bone"
                        : "text-bone/75 hover:text-bone"
                    }`}
                  >
                    <input
                      type="radio"
                      name="mini-verdict"
                      value={opt.id}
                      checked={selected === opt.id}
                      onChange={() => {
                        audioManager.playTactile("click");
                        setSelected(opt.id);
                      }}
                      className="accent-lamp"
                    />
                    <span className="text-base">{opt.label}</span>
                  </label>
                ))}
              </div>
              <button
                type="submit"
                disabled={!selected || submitting}
                className="border border-bone/70 bg-bone text-ink disabled:opacity-40 hover:bg-lamp hover:border-lamp font-mono text-xs tracking-[0.16em] uppercase px-7 py-3 transition-colors"
              >
                {submitting ? "Filing…" : "File verdict"}
              </button>
            </fieldset>
          </form>
        )}

        {result && (
          <div className="paper p-7 sm:p-9 border border-pen/20 space-y-6">
            <div className="flex items-start justify-between gap-4 border-b border-pen/15 pb-4">
              <div>
                <div className="font-mono text-[11px] text-pen/60 uppercase">
                  Rank for {investigatorId || "Investigator"} · {result.timeUsed}s
                </div>
                <h3 className="font-serif text-4xl text-pen mt-1">{result.rank}</h3>
              </div>
              <span className="stamp text-ox text-[10px]">
                {result.accurate ? "CORROBORATED" : "REVIEW"}
              </span>
            </div>

            <p className="text-[17px] text-pen/85 leading-relaxed max-w-2xl">
              {result.debrief}
            </p>

            <div className="flex flex-wrap gap-3">
              <button
                type="button"
                onClick={handleShare}
                className="bg-pen text-paper hover:bg-ox font-mono text-xs tracking-wider px-5 py-3 transition-colors"
              >
                {copied ? "Link copied!" : "Flex & challenge friends →"}
              </button>
              <button
                type="button"
                onClick={() => {
                  track("share_card", { type: "rank_image", rank: result.rank });
                  downloadCard({
                    heading: "GREYFILES • FILE 000 • RANK ASSIGNED",
                    title: result.rank,
                    lines: [
                      `INVESTIGATOR  ${investigatorId || "UNREGISTERED"}`,
                      `TIME          ${result.timeUsed}s of 180s`,
                      `VERDICT       ${result.accurate ? "CORROBORATED" : "UNDER REVIEW"}`,
                    ],
                    filename: `greyfiles-rank-${result.rank.toLowerCase().replace(/\s+/g, "-")}.png`,
                  });
                }}
                className="border border-pen/35 text-pen hover:border-pen font-mono text-xs tracking-wider px-5 py-3 transition-colors"
              >
                Save rank card
              </button>
              <button
                type="button"
                onClick={handleReset}
                className="font-mono text-xs text-pen/60 hover:text-pen underline underline-offset-4 px-2 py-3"
              >
                Retry
              </button>
            </div>

            <div className="pt-4 border-t border-pen/15 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <p className="text-sm text-pen/70">
                That was 3 clues. A full GREYFILES box has a whole table’s worth.
              </p>
              <a
                href="#checkout"
                className="font-mono text-xs text-ox hover:text-pen underline underline-offset-4"
              >
                See the real case files →
              </a>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
