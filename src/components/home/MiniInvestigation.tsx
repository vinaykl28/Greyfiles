"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { Share2, Check } from "lucide-react";
import { DAILY_FILES, type DailyFileChallenge } from "@/content/dailyFiles";
import { track } from "@/lib/track";

interface Verdict {
  rank: string;
  timeUsed: number;
  accurate: boolean;
  debrief: string;
}

const fmt = (s: number) =>
  `${String(Math.floor(s / 60)).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`;

export function MiniInvestigation({
  challenge = DAILY_FILES[0],
}: {
  challenge?: DailyFileChallenge;
}) {
  const [phase, setPhase] = useState<"intro" | "active" | "result">("intro");
  const [elapsed, setElapsed] = useState(0);
  const [choice, setChoice] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [verdict, setVerdict] = useState<Verdict | null>(null);
  const [copied, setCopied] = useState(false);
  const startRef = useRef(0);
  const resultRef = useRef<HTMLDivElement>(null);
  const firstClueRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (phase !== "active") return;
    const id = window.setInterval(() => {
      setElapsed(Math.floor((Date.now() - startRef.current) / 1000));
    }, 1000);
    return () => window.clearInterval(id);
  }, [phase]);

  useEffect(() => {
    if (phase === "result") resultRef.current?.focus();
    if (phase === "active") firstClueRef.current?.focus();
  }, [phase]);

  const start = () => {
    startRef.current = Date.now();
    setElapsed(0);
    setChoice("");
    setVerdict(null);
    setError("");
    setCopied(false);
    setPhase("active");
    track("daily_file_start", { id: challenge.id });
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!choice) {
      setError("Choose who you believe is responsible.");
      return;
    }
    setSubmitting(true);
    setError("");
    const timeUsed = Math.min(180, Math.floor((Date.now() - startRef.current) / 1000));
    try {
      const res = await fetch("/api/mini-case", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ choice, timeUsed, challengeId: challenge.id }),
      });
      if (!res.ok) throw new Error();
      const data = (await res.json()) as Verdict;
      setVerdict(data);
      setPhase("result");
      track("daily_file_complete", {
        id: challenge.id,
        accurate: data.accurate,
        seconds: data.timeUsed,
      });
    } catch {
      setError("We could not reach the case room. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  const shareResult = async () => {
    if (!verdict) return;
    const text = `Greyfiles — ${challenge.code}: ${verdict.accurate ? "Solved" : "Attempted"} in ${fmt(verdict.timeUsed)} (${verdict.rank}).`;
    const url = typeof window !== "undefined" ? window.location.origin : "";
    track("daily_file_share", { id: challenge.id, accurate: verdict.accurate });
    try {
      if (navigator.share) {
        await navigator.share({ title: "Greyfiles — The Daily File", text, url });
        return;
      }
      await navigator.clipboard.writeText(`${text} ${url}`);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2500);
    } catch {
      /* user cancelled share */
    }
  };

  if (phase === "intro") {
    return (
      <div className="flex flex-col items-start gap-8 border border-hairline bg-obsidian p-8 sm:p-12 lg:flex-row lg:items-center lg:justify-between">
        <div className="max-w-xl">
          <p className="eyebrow">{challenge.code}</p>
          <p className="headline mt-4 text-3xl sm:text-4xl">{challenge.title}</p>
          <p className="body-lg mt-4 text-[15px]">{challenge.scenario}</p>
        </div>
        <button type="button" onClick={start} className="btn btn-primary shrink-0">
          Open the file
        </button>
      </div>
    );
  }

  if (phase === "result" && verdict) {
    return (
      <div
        ref={resultRef}
        tabIndex={-1}
        className="fade-in border border-hairline bg-obsidian p-8 focus:outline-none sm:p-12"
        aria-live="polite"
      >
        <div className="flex flex-wrap items-baseline justify-between gap-4">
          <p className="eyebrow text-accent-text">
            {verdict.accurate ? "Case closed" : "Incomplete theory"}
          </p>
          <p className="meta">Closed in {fmt(verdict.timeUsed)}</p>
        </div>
        <p className="display mt-6 text-5xl sm:text-6xl">{verdict.rank}</p>
        <p className="body-lg mt-6 max-w-2xl">{verdict.debrief}</p>

        <div className="mt-10 flex flex-wrap gap-3">
          <Link href="/#collection" className="btn btn-buy">
            Explore the full cases
          </Link>
          <button type="button" onClick={shareResult} className="btn btn-ghost">
            {copied ? (
              <>
                <Check className="h-4 w-4" />
                Result copied
              </>
            ) : (
              <>
                <Share2 className="h-4 w-4" />
                Share result
              </>
            )}
          </button>
          <button type="button" onClick={start} className="btn text-silver hover:text-ivory">
            Investigate again
          </button>
        </div>

        <p className="mt-8 text-sm text-silver">
          That was one minute and three exhibits. A full Greyfiles box holds hours of physical evidence.
        </p>
      </div>
    );
  }

  return (
    <form onSubmit={submit} className="fade-in border border-hairline bg-obsidian p-6 sm:p-10">
      <div className="flex items-center justify-between">
        <p className="eyebrow">{challenge.code}</p>
        <p className="meta" aria-label={`Elapsed time ${elapsed} seconds`}>
          {fmt(elapsed)}
        </p>
      </div>

      <div className="mt-8 grid gap-4 md:grid-cols-3">
        {challenge.exhibits.map((c, i) => (
          <div
            key={c.ref}
            ref={i === 0 ? firstClueRef : undefined}
            tabIndex={i === 0 ? -1 : undefined}
            className="bg-paper p-6 text-paper-ink border border-hairline focus:outline-none"
          >
            <p className="text-[11px] font-medium uppercase tracking-[0.2em] text-burgundy">
              {c.ref}
            </p>
            <p className="headline mt-3 text-2xl">{c.title}</p>
            <p className="mt-3 text-[15px] leading-relaxed text-paper-ink/80">{c.body}</p>
          </div>
        ))}
      </div>

      <fieldset className="mt-10">
        <legend className="headline text-2xl sm:text-3xl">{challenge.question}</legend>
        <div className="mt-6 grid gap-3 md:grid-cols-3">
          {challenge.options.map((o) => {
            const selected = choice === o.id;
            return (
              <label
                key={o.id}
                className={`flex cursor-pointer items-center gap-3 border px-5 py-4 text-[15px] transition-colors ${
                  selected
                    ? "border-ivory text-ivory"
                    : "border-hairline-strong text-ivory/75 hover:border-ivory/60"
                }`}
              >
                <input
                  type="radio"
                  name="verdict"
                  value={o.id}
                  checked={selected}
                  onChange={() => setChoice(o.id)}
                  className="h-4 w-4 accent-[#641e2b]"
                />
                {o.label}
              </label>
            );
          })}
        </div>
      </fieldset>

      {error && (
        <p role="alert" className="mt-4 text-sm text-[#c9798a]">
          {error}
        </p>
      )}

      <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center">
        <button type="submit" disabled={submitting} className="btn btn-primary">
          {submitting ? "Checking the evidence…" : "Submit verdict"}
        </button>
        <button
          type="button"
          onClick={() => setPhase("intro")}
          className="btn text-silver hover:text-ivory"
        >
          Close the file
        </button>
      </div>
    </form>
  );
}
