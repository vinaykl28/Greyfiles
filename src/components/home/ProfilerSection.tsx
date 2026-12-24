"use client";

import React, { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { RotateCcw } from "lucide-react";
import { formatINR, getProduct, type ProductId } from "@/content/catalog";
import { Container, SectionIntro } from "@/components/site/Layout";
import { AddToBagButton } from "@/components/site/AddToBagButton";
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
  prompt: string;
  options: Option[];
}

const QUESTIONS: Question[] = [
  {
    id: "instinct",
    prompt: "You arrive at a quiet scene before anyone else. What do you reach for first?",
    options: [
      {
        id: "receipts",
        label: "The ledger, receipts, and timestamps",
        detail: "Numbers rarely lie, even when people do.",
        scores: { forensic: 2, strategist: 1 },
        caseBias: "case-0714",
      },
      {
        id: "statements",
        label: "The witness statements",
        detail: "Every alibi has a seam where the story slips.",
        scores: { interrogator: 2, profiler: 1 },
        caseBias: "case-002",
      },
      {
        id: "room",
        label: "The layout of the room",
        detail: "Doors, locks, sightlines, and what was moved.",
        scores: { strategist: 2, forensic: 1 },
        caseBias: "case-002",
      },
      {
        id: "motives",
        label: "The relationships between everyone present",
        detail: "Opportunity matters less than why someone snapped.",
        scores: { profiler: 2, interrogator: 1 },
      },
    ],
  },
  {
    id: "atmosphere",
    prompt: "Which kind of story pulls you in fastest?",
    options: [
      {
        id: "noir",
        label: "Cold, modern thriller & corporate secrets",
        detail: "A missing file, a hotel corridor, seven missing minutes.",
        scores: { forensic: 2, strategist: 1 },
        caseBias: "case-0714",
      },
      {
        id: "horror",
        label: "Atmospheric locked-room mystery",
        detail: "Old family tensions, ritual, and a bolted door.",
        scores: { profiler: 2, interrogator: 1 },
        caseBias: "case-002",
      },
      {
        id: "both-tones",
        label: "Both—I like alternating between cold logic and dark atmosphere",
        detail: "Two distinct moods across two evenings.",
        scores: { strategist: 1, forensic: 1, profiler: 1 },
        caseBias: "bundle-all",
      },
    ],
  },
  {
    id: "time",
    prompt: "How long do you want the investigation to last?",
    options: [
      {
        id: "crisp",
        label: "1.5 to 2.5 hours — a sharp, focused evening",
        detail: "Tight pacing from first clue to final accusation.",
        scores: { forensic: 1, strategist: 1 },
        caseBias: "case-0714",
      },
      {
        id: "deep",
        label: "2.5 to 3.5 hours — a deep, late-night session",
        detail: "More suspects, layered dossiers, and room to debate.",
        scores: { interrogator: 1, profiler: 1 },
        caseBias: "case-002",
      },
      {
        id: "weekend",
        label: "Two nights or a full weekend",
        detail: "Enough evidence to keep the table busy twice.",
        scores: { strategist: 2 },
        caseBias: "bundle-all",
      },
    ],
  },
  {
    id: "players",
    prompt: "Who is around the table?",
    options: [
      {
        id: "solo",
        label: "Just me — a quiet solo investigation",
        detail: "No distractions, my own pace.",
        scores: { forensic: 2 },
        caseBias: "case-0714",
      },
      {
        id: "pair",
        label: "Two of us — date night or a close friend",
        detail: "Trading theories over tea or dinner.",
        scores: { profiler: 2 },
        caseBias: "case-0714",
      },
      {
        id: "group",
        label: "3 to 6 players — friends or family",
        detail: "Passing dossiers across the table and arguing timelines.",
        scores: { interrogator: 2, strategist: 1 },
        caseBias: "case-002",
      },
    ],
  },
  {
    id: "pressure",
    prompt: "When two clues contradict each other, what is your instinct?",
    options: [
      {
        id: "timeline",
        label: "Rebuild the timeline minute by minute",
        detail: "One of the timestamps is impossible.",
        scores: { strategist: 2 },
      },
      {
        id: "detail",
        label: "Re-read the smallest physical detail",
        detail: "A keycard, a receipt, a single mark on paper.",
        scores: { forensic: 2 },
      },
      {
        id: "lie",
        label: "Ask who benefits from the confusion",
        detail: "Someone planted the contradiction.",
        scores: { interrogator: 2 },
      },
      {
        id: "pattern",
        label: "Look at the emotional pattern behind the crime",
        detail: "People repeat themselves under pressure.",
        scores: { profiler: 2 },
      },
    ],
  },
];

interface Archetype {
  id: ArchetypeId;
  title: string;
  summary: string;
  strength: string;
}

const ARCHETYPES: Record<ArchetypeId, Archetype> = {
  forensic: {
    id: "forensic",
    title: "The Forensic Mind",
    summary:
      "You trust paper trails over speculation. While others debate motives, you spot the missing seven minutes, the altered voucher, and the physical detail that breaks an alibi.",
    strength: "Precision, document analysis, and timeline verification",
  },
  interrogator: {
    id: "interrogator",
    title: "The Interrogator",
    summary:
      "You listen for what people leave out. You compare witness statements side by side until a quiet contradiction gives the whole story away.",
    strength: "Cross-examination, motive reading, and spotting half-truths",
  },
  strategist: {
    id: "strategist",
    title: "The Strategist",
    summary:
      "You see the entire board at once—floor plans, locked doors, keys, and opportunity. You reconstruct how the crime was physically possible before naming anyone.",
    strength: "Spatial reasoning, sequence reconstruction, and systems thinking",
  },
  profiler: {
    id: "profiler",
    title: "The Profiler",
    summary:
      "You read the human fault lines beneath the evidence—fear, loyalty, resentment, and silence. You understand why the crime happened long before others see how.",
    strength: "Psychological insight, pattern recognition, and narrative synthesis",
  },
};

export function ProfilerSection() {
  const [step, setStep] = useState<number>(0);
  const [answers, setAnswers] = useState<Record<string, Option>>({});
  const [showResult, setShowResult] = useState(false);

  const currentQuestion = QUESTIONS[step];

  const selectOption = (option: Option) => {
    const next = { ...answers, [currentQuestion.id]: option };
    setAnswers(next);

    if (step < QUESTIONS.length - 1) {
      setStep(step + 1);
    } else {
      setShowResult(true);
      track("profiler_complete");
    }
  };

  const reset = () => {
    setAnswers({});
    setStep(0);
    setShowResult(false);
  };

  // Compute archetype & recommended case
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

  Object.values(answers).forEach((opt) => {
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

  let recommendedId: ProductId = "case-002";
  if (caseVotes["bundle-all"] >= 1 && Object.values(answers).length >= 5) {
    recommendedId = "bundle-all";
  } else if (caseVotes["case-0714"] > caseVotes["case-002"]) {
    recommendedId = "case-0714";
  }
  const recommended = getProduct(recommendedId);

  return (
    <section id="profiler" aria-labelledby="profiler-title" className="py-28 sm:py-36">
      <Container>
        <SectionIntro
          eyebrow="The Greyfiles Profiler"
          title={<span id="profiler-title">What kind of detective are you?</span>}
          lede="Five questions on instinct, atmosphere, and company. No sign-up—just a reading of how you investigate and which file suits your table."
        />

        <div className="mt-16 border border-hairline bg-obsidian-2 p-7 sm:p-12">
          {!showResult ? (
            <div className="space-y-8">
              <div className="flex items-center justify-between border-b border-hairline pb-4">
                <span className="eyebrow">
                  Question {String(step + 1).padStart(2, "0")} of {String(QUESTIONS.length).padStart(2, "0")}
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

              <h3 className="headline max-w-2xl text-3xl sm:text-4xl">
                {currentQuestion.prompt}
              </h3>

              <div className="grid gap-4 md:grid-cols-2">
                {currentQuestion.options.map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => selectOption(opt)}
                    className="group flex flex-col justify-between border border-hairline-strong bg-obsidian p-6 text-left transition-colors hover:border-ivory"
                  >
                    <div>
                      <p className="headline text-2xl text-ivory group-hover:text-white">
                        {opt.label}
                      </p>
                      <p className="mt-2 text-sm text-silver">{opt.detail}</p>
                    </div>
                  </button>
                ))}
              </div>

              {step > 0 && (
                <button
                  type="button"
                  onClick={() => setStep(step - 1)}
                  className="text-xs uppercase tracking-[0.16em] text-silver hover:text-ivory"
                >
                  ← Previous question
                </button>
              )}
            </div>
          ) : (
            <div className="fade-in grid items-center gap-12 lg:grid-cols-12">
              <div className="space-y-6 lg:col-span-7">
                <p className="eyebrow text-accent-text">Your investigative profile</p>
                <h3 className="display text-5xl sm:text-6xl">{archetype.title}</h3>
                <p className="body-lg max-w-xl">{archetype.summary}</p>
                <p className="meta">Primary strength: {archetype.strength}</p>

                <div className="pt-2">
                  <button
                    type="button"
                    onClick={reset}
                    className="inline-flex items-center gap-2 text-xs uppercase tracking-[0.16em] text-silver hover:text-ivory"
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                    Retake assessment
                  </button>
                </div>
              </div>

              <div className="border border-hairline bg-obsidian p-6 sm:p-8 lg:col-span-5">
                <p className="eyebrow">Recommended for you</p>
                <div className="mt-4 flex items-center gap-4">
                  <div className="img-frame relative h-20 w-24 shrink-0">
                    <Image
                      src={recommended.image}
                      alt={recommended.title}
                      fill
                      sizes="96px"
                      className="object-cover"
                    />
                  </div>
                  <div className="min-w-0">
                    <p className="eyebrow text-[10px]">{recommended.code}</p>
                    <h4 className="headline mt-1 text-2xl">{recommended.title}</h4>
                    <p className="price meta mt-1">
                      {formatINR(recommended.price)} · {recommended.players} · {recommended.duration}
                    </p>
                  </div>
                </div>
                <p className="mt-4 text-sm leading-relaxed text-silver">
                  {recommended.hook}
                </p>
                <div className="mt-6 flex flex-col gap-3 sm:flex-row">
                  <AddToBagButton productId={recommended.id} className="btn btn-buy flex-1" />
                  <Link href={`/cases/${recommended.slug}`} className="btn btn-ghost flex-1">
                    View case
                  </Link>
                </div>
              </div>
            </div>
          )}
        </div>
      </Container>
    </section>
  );
}
