"use client";

import React, { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowLeft, ArrowRight, RotateCcw } from "lucide-react";
import { formatINR, getProduct, getSpecs, type ProductId } from "@/content/catalog";
import { AddToBagButton } from "@/components/site/AddToBagButton";
import { SpecList } from "@/components/site/Layout";
import { track } from "@/lib/track";

type ArchetypeId = "forensic" | "interrogator" | "strategist" | "profiler";

interface Option {
  id: string;
  label: string;
  detail: string;
  scores: Partial<Record<ArchetypeId, number>>;
  caseBias?: ProductId;
}

interface Question {
  id: string;
  eyebrow: string;
  prompt: string;
  options: Option[];
}

const STORAGE_KEY = "greyfiles.findMyCase.v1";

const QUESTIONS: Question[] = [
  {
    id: "players",
    eyebrow: "Question 01 · Company",
    prompt: "How many investigators will be at the table?",
    options: [
      {
        id: "solo",
        label: "Just me (1 player)",
        detail: "A quiet solo evening at my own pace.",
        scores: { forensic: 2 },
        caseBias: "case-0714",
      },
      {
        id: "duo",
        label: "Two of us (2 players)",
        detail: "A date night or a close friend across the table.",
        scores: { profiler: 2 },
        caseBias: "case-0714",
      },
      {
        id: "small-group",
        label: "3–4 players",
        detail: "Passing dossiers around and comparing theories.",
        scores: { strategist: 2, interrogator: 1 },
        caseBias: "case-002",
      },
      {
        id: "large-group",
        label: "5–6 players",
        detail: "A full table with competing suspects and viewpoints.",
        scores: { interrogator: 2, strategist: 1 },
        caseBias: "case-002",
      },
    ],
  },
  {
    id: "atmosphere",
    eyebrow: "Question 02 · Atmosphere",
    prompt: "Which kind of mystery draws you in?",
    options: [
      {
        id: "horror",
        label: "Atmospheric & locked-room",
        detail: "Thirteen brass lamps, family secrets, and a bolted prayer room.",
        scores: { profiler: 2, interrogator: 1 },
        caseBias: "case-002",
      },
      {
        id: "noir",
        label: "Cold thriller & corporate noir",
        detail: "A hotel corridor, missing audit files, and seven lost minutes.",
        scores: { forensic: 2, strategist: 1 },
        caseBias: "case-0714",
      },
      {
        id: "both",
        label: "Both moods appeal equally",
        detail: "I enjoy contrasting settings across different nights.",
        scores: { strategist: 1, forensic: 1, profiler: 1 },
        caseBias: "bundle-all",
      },
    ],
  },
  {
    id: "duration",
    eyebrow: "Question 03 · Time",
    prompt: "How much time do you have for the investigation?",
    options: [
      {
        id: "short",
        label: "1.5 to 2.5 hours",
        detail: "A focused single-evening case from opening seal to verdict.",
        scores: { forensic: 1, strategist: 1 },
        caseBias: "case-0714",
      },
      {
        id: "long",
        label: "2.5 to 3.5 hours",
        detail: "A deeper, late-night session with five suspect dossiers.",
        scores: { interrogator: 1, profiler: 1 },
        caseBias: "case-002",
      },
      {
        id: "weekend",
        label: "4–6 hours across two nights",
        detail: "Enough physical evidence for a full weekend.",
        scores: { strategist: 2 },
        caseBias: "bundle-all",
      },
    ],
  },
  {
    id: "depth",
    eyebrow: "Question 04 · Complexity",
    prompt: "How dense do you like the evidence trail to be?",
    options: [
      {
        id: "crisp",
        label: "Focused & tight-paced",
        detail: "A streamlined trail of keycards, audit memos, and CCTV stills.",
        scores: { forensic: 2 },
        caseBias: "case-0714",
      },
      {
        id: "layered",
        label: "Multi-suspect & layered",
        detail: "Five separate statements, floor plans, and interwoven motives.",
        scores: { interrogator: 2, strategist: 1 },
        caseBias: "case-002",
      },
    ],
  },
  {
    id: "personality",
    eyebrow: "Question 05 · Instinct",
    prompt: "When two clues contradict each other, what do you do first?",
    options: [
      {
        id: "forensic",
        label: "Inspect the physical paper trail",
        detail: "Receipts, keycards, and numbers rarely lie.",
        scores: { forensic: 2 },
      },
      {
        id: "interrogator",
        label: "Re-read the witness statements",
        detail: "Someone’s alibi has a quiet seam.",
        scores: { interrogator: 2 },
      },
      {
        id: "strategist",
        label: "Reconstruct the room and timeline",
        detail: "Check who could physically be where, and when.",
        scores: { strategist: 2 },
      },
      {
        id: "profiler",
        label: "Examine motive and relationships",
        detail: "Ask who had the deepest reason to act.",
        scores: { profiler: 2 },
      },
    ],
  },
];

const ARCHETYPES: Record<
  ArchetypeId,
  { title: string; summary: string; strength: string }
> = {
  forensic: {
    title: "The Forensic Mind",
    summary:
      "You trust paper trails over speculation. While others debate motives, you spot the missing seven minutes, the altered voucher, and the physical detail that breaks an alibi.",
    strength: "Precision, document analysis, and timeline verification",
  },
  interrogator: {
    title: "The Interrogator",
    summary:
      "You listen for what people leave out. You compare witness statements side by side until a quiet contradiction gives the whole story away.",
    strength: "Cross-examination, motive reading, and spotting half-truths",
  },
  strategist: {
    title: "The Strategist",
    summary:
      "You see the entire scene at once—floor plans, locked doors, keys, and opportunity. You reconstruct how the crime was physically possible before naming anyone.",
    strength: "Spatial reasoning, sequence reconstruction, and systems thinking",
  },
  profiler: {
    title: "The Profiler",
    summary:
      "You read the human fault lines beneath the evidence—fear, loyalty, resentment, and silence. You understand why the crime happened long before others see how.",
    strength: "Psychological insight, pattern recognition, and narrative synthesis",
  },
};

export function FindMyCaseFlow() {
  const [step, setStep] = useState(0);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [showResult, setShowResult] = useState(false);

  // Restore saved assessment state so "Back to Results" preserves answers
  useEffect(() => {
    try {
      const raw = window.sessionStorage.getItem(STORAGE_KEY);
      if (!raw) return;
      const parsed = JSON.parse(raw) as {
        answers?: Record<string, string>;
        showResult?: boolean;
        step?: number;
      };
      if (parsed.answers) setAnswers(parsed.answers);
      if (typeof parsed.step === "number") setStep(parsed.step);
      if (parsed.showResult) setShowResult(true);
    } catch {
      /* ignore */
    }
  }, []);

  const persist = (
    nextAnswers: Record<string, string>,
    nextStep: number,
    nextShowResult: boolean
  ) => {
    try {
      window.sessionStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({
          answers: nextAnswers,
          step: nextStep,
          showResult: nextShowResult,
        })
      );
    } catch {
      /* ignore */
    }
  };

  const currentQuestion = QUESTIONS[step];
  const currentSelectedId = answers[currentQuestion.id];

  const handleSelect = (optionId: string) => {
    const next = { ...answers, [currentQuestion.id]: optionId };
    setAnswers(next);
    persist(next, step, false);
  };

  const handleNext = () => {
    if (!currentSelectedId) return;
    if (step < QUESTIONS.length - 1) {
      const nextStep = step + 1;
      setStep(nextStep);
      persist(answers, nextStep, false);
    } else {
      setShowResult(true);
      persist(answers, step, true);
      track("find_my_case_complete");
    }
  };

  const handlePrev = () => {
    if (step > 0) {
      const prevStep = step - 1;
      setStep(prevStep);
      persist(answers, prevStep, false);
    }
  };

  const handleRestart = () => {
    setAnswers({});
    setStep(0);
    setShowResult(false);
    try {
      window.sessionStorage.removeItem(STORAGE_KEY);
    } catch {
      /* ignore */
    }
  };

  // Compute archetype & recommended case strictly from verified products
  const scoreMap: Record<ArchetypeId, number> = {
    forensic: 0,
    interrogator: 0,
    strategist: 0,
    profiler: 0,
  };
  const caseVotes: Record<ProductId, number> = {
    "case-002": 0,
    "case-0714": 0,
    "bundle-all": 0,
  };

  QUESTIONS.forEach((q) => {
    const chosenId = answers[q.id];
    const opt = q.options.find((o) => o.id === chosenId);
    if (!opt) return;
    (Object.keys(opt.scores) as ArchetypeId[]).forEach((k) => {
      scoreMap[k] += opt.scores[k] ?? 0;
    });
    if (opt.caseBias) {
      caseVotes[opt.caseBias] += 1;
    }
  });

  const topArchetypeId = (Object.keys(scoreMap) as ArchetypeId[]).sort(
    (a, b) => scoreMap[b] - scoreMap[a]
  )[0];
  const archetype = ARCHETYPES[topArchetypeId];

  // If 5-6 players selected, bundle or case-002 (1-6 players); case-0714 supports 1-4 players
  const isLargeGroup = answers.players === "large-group";
  let recommendedId: ProductId = "case-002";
  if (!isLargeGroup && caseVotes["bundle-all"] >= 1) {
    recommendedId = "bundle-all";
  } else if (!isLargeGroup && caseVotes["case-0714"] > caseVotes["case-002"]) {
    recommendedId = "case-0714";
  }

  const recommended = getProduct(recommendedId);
  const altId: ProductId = recommendedId === "case-002" ? "case-0714" : "case-002";
  const alternative = getProduct(altId);

  if (showResult) {
    return (
      <div className="fade-in space-y-12">
        <div className="grid items-start gap-10 border border-hairline bg-obsidian-2 p-7 sm:p-12 lg:grid-cols-12">
          <div className="space-y-6 lg:col-span-6">
            <p className="eyebrow text-accent-text">Your detective profile</p>
            <h2 className="display text-4xl sm:text-5xl lg:text-6xl">
              {archetype.title}
            </h2>
            <p className="body-lg">{archetype.summary}</p>
            <p className="meta">Primary strength: {archetype.strength}</p>

            <button
              type="button"
              onClick={handleRestart}
              className="inline-flex items-center gap-2 pt-2 text-xs font-medium uppercase tracking-[0.16em] text-silver hover:text-ivory"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Restart assessment
            </button>
          </div>

          <div className="border border-hairline bg-obsidian p-6 sm:p-8 lg:col-span-6">
            <p className="eyebrow">Recommended case</p>
            <div className="mt-5 grid gap-6 sm:grid-cols-12 sm:items-center">
              <div className="img-frame relative aspect-[4/3] sm:col-span-5">
                <Image
                  src={recommended.image}
                  alt={recommended.gallery[0].alt}
                  fill
                  sizes="(min-width: 1024px) 22vw, 100vw"
                  className="object-cover"
                />
              </div>
              <div className="sm:col-span-7 space-y-2">
                <p className="eyebrow text-[10px]">{recommended.code}</p>
                <h3 className="headline text-3xl">{recommended.title}</h3>
                <p className="price text-xl">{formatINR(recommended.price)}</p>
              </div>
            </div>

            <p className="body-lg mt-5 text-[15px]">{recommended.synopsis}</p>
            <SpecList
              items={getSpecs(recommended)}
              className="mt-6 border-t border-hairline pt-5"
            />

            <div className="mt-7 flex flex-col gap-3 sm:flex-row">
              <Link
                href={`/cases/${recommended.slug}?from=results`}
                className="btn btn-primary flex-1"
              >
                Open case file
              </Link>
              <AddToBagButton
                productId={recommended.id}
                label={`Add to bag · ${formatINR(recommended.price)}`}
                className="btn btn-buy flex-1"
              />
            </div>
          </div>
        </div>

        {/* Also worth considering */}
        <div className="flex flex-col justify-between gap-6 border border-hairline p-6 sm:flex-row sm:items-center sm:p-8">
          <div>
            <p className="eyebrow">Alternative open file</p>
            <h3 className="headline mt-2 text-2xl sm:text-3xl">{alternative.title}</h3>
            <p className="meta mt-1">
              {alternative.players} · {alternative.duration} · {formatINR(alternative.price)}
            </p>
          </div>
          <Link
            href={`/cases/${alternative.slug}?from=results`}
            className="btn btn-ghost shrink-0"
          >
            View {alternative.title}
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="border border-hairline bg-obsidian-2 p-7 sm:p-12">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-hairline pb-5">
        <span className="eyebrow">{currentQuestion.eyebrow}</span>
        <div className="flex items-center gap-3">
          <span className="meta">
            {step + 1} / {QUESTIONS.length}
          </span>
          <div className="flex gap-1.5" aria-hidden="true">
            {QUESTIONS.map((q, i) => (
              <span
                key={q.id}
                className={`h-1 w-6 transition-colors ${
                  i <= step ? "bg-burgundy" : "bg-hairline-strong"
                }`}
              />
            ))}
          </div>
        </div>
      </div>

      <h2 className="headline mt-8 max-w-2xl text-3xl sm:text-4xl">
        {currentQuestion.prompt}
      </h2>

      <div className="mt-8 grid gap-4 md:grid-cols-2" role="radiogroup" aria-label={currentQuestion.prompt}>
        {currentQuestion.options.map((opt) => {
          const selected = currentSelectedId === opt.id;
          return (
            <button
              key={opt.id}
              type="button"
              role="radio"
              aria-checked={selected}
              onClick={() => handleSelect(opt.id)}
              className={`flex flex-col justify-between border p-6 text-left transition-colors ${
                selected
                  ? "border-ivory bg-obsidian text-ivory"
                  : "border-hairline-strong bg-obsidian/50 text-ivory/80 hover:border-ivory/60"
              }`}
            >
              <div>
                <p className="headline text-2xl">{opt.label}</p>
                <p className="mt-2 text-sm text-silver">{opt.detail}</p>
              </div>
            </button>
          );
        })}
      </div>

      <div className="mt-10 flex flex-wrap items-center justify-between gap-4 border-t border-hairline pt-6">
        <div className="flex items-center gap-4">
          <button
            type="button"
            onClick={handlePrev}
            disabled={step === 0}
            className="btn btn-ghost min-h-[44px] px-4 disabled:opacity-35"
          >
            <ArrowLeft className="h-4 w-4" />
            Previous
          </button>
          <button
            type="button"
            onClick={handleRestart}
            className="text-xs uppercase tracking-[0.16em] text-silver hover:text-ivory"
          >
            Restart
          </button>
        </div>

        <button
          type="button"
          onClick={handleNext}
          disabled={!currentSelectedId}
          className="btn btn-buy min-h-[44px]"
        >
          <span>{step === QUESTIONS.length - 1 ? "Reveal my match" : "Next"}</span>
          <ArrowRight className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}
