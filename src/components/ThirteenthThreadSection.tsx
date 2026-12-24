"use client";

import React, { Suspense, useRef, useState } from "react";
import dynamic from "next/dynamic";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useEffect } from "react";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { audioManager } from "@/lib/audio";
import { markFound } from "@/lib/investigation";
import { track } from "@/lib/track";
import { getProduct } from "@/content/catalog";
import { SectionHead, CaseLedger } from "./ui";

const CASE = getProduct("case-002");

const ThirteenthThreadLamps3D = dynamic(
  () => import("./ThirteenthThreadLamps3D"),
  {
    ssr: false,
    loading: () => (
      <div className="w-full h-full flex items-center justify-center bg-ink">
        <span className="label">Entering prayer room…</span>
      </div>
    ),
  }
);

interface ThirteenthThreadSectionProps {
  onSelectCaseForCheckout: (caseId: "case-002") => void;
}

export function ThirteenthThreadSection({
  onSelectCaseForCheckout,
}: ThirteenthThreadSectionProps) {
  const reducedMotion = useReducedMotion();
  const containerRef = useRef<HTMLDivElement>(null);
  const [litCount, setLitCount] = useState(0);
  const [allOut, setAllOut] = useState(false);
  const [visitorTime, setVisitorTime] = useState("02:14");
  const prevCountRef = useRef(0);
  const prevAllOutRef = useRef(false);

  const stampVisitorTime = () =>
    setVisitorTime(
      new Date().toLocaleTimeString("en-IN", {
        hour: "2-digit",
        minute: "2-digit",
        hour12: false,
      })
    );

  useEffect(() => {
    if (!containerRef.current || reducedMotion) return;
    gsap.registerPlugin(ScrollTrigger);

    const trigger = ScrollTrigger.create({
      trigger: containerRef.current,
      start: "top center",
      end: "bottom bottom",
      scrub: true,
      onUpdate: (self) => {
        const step = Math.min(13, Math.floor(self.progress * 14));
        if (step >= 13) {
          if (!prevAllOutRef.current) {
            prevAllOutRef.current = true;
            audioManager.playTactile("thud");
            markFound("lamps");
            stampVisitorTime();
            track("lamps_extinguished", { via: "scroll" });
          }
          setLitCount(13);
          setAllOut(true);
        } else {
          if (step > prevCountRef.current) {
            audioManager.playTactile("chime");
          }
          prevCountRef.current = step;
          prevAllOutRef.current = false;
          setLitCount(step);
          setAllOut(false);
        }
      },
    });

    return () => {
      trigger.kill();
    };
  }, [reducedMotion]);

  const handleManualStep = (next: number) => {
    if (next >= 13) {
      audioManager.playTactile("thud");
      markFound("lamps");
      stampVisitorTime();
      track("lamps_extinguished", { via: "manual" });
      setLitCount(13);
      setAllOut(true);
    } else {
      audioManager.playTactile("chime");
      setLitCount(next);
      setAllOut(false);
    }
  };

  return (
    <section
      id="thirteenth-thread"
      ref={containerRef}
      className="relative bg-ink py-20 sm:py-28 px-5 sm:px-10"
    >
      <div className="max-w-5xl mx-auto">
        <SectionHead
          fileRef="CASE 002/2025 · KALLUR, KARNATAKA"
          page="PAGE 01"
          title="The Thirteenth Thread"
          lede={
            <>
              Devraj Hegde, 58, is found dead inside his locked prayer room
              amid thirteen brass oil lamps. Five people held keys.
            </>
          }
        />

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          {/* 3D Ring of 13 Lamps */}
          <div className="lg:col-span-7 relative h-[360px] sm:h-[440px] border border-line bg-[#080706] overflow-hidden">
            <Suspense
              fallback={
                <div className="w-full h-full flex items-center justify-center label">
                  Loading 13 lamps…
                </div>
              }
            >
              <ThirteenthThreadLamps3D
                litCount={litCount}
                allOut={allOut}
                reducedMotion={reducedMotion}
              />
            </Suspense>

            <div className="absolute top-4 left-4 z-10 font-mono text-[11px] bg-ink/85 px-2.5 py-1 border border-line">
              {allOut ? (
                <span className="text-ox">13 / 13 · extinguished</span>
              ) : (
                <span className="text-lamp">Lamps lit: {litCount} / 13</span>
              )}
            </div>

            {allOut && (
              <div className="absolute inset-0 z-20 flex items-center justify-center bg-ink/88 p-6 sm:p-10 text-center">
                <div className="max-w-md space-y-4">
                  <div className="font-mono text-[11px] tracking-[0.2em] text-ox uppercase">
                    The 13th lamp went out
                  </div>
                  <p className="font-serif text-2xl sm:text-3xl text-bone leading-snug">
                    “You counted thirteen. So did Devraj Hegde before the door
                    was bolted from inside.”
                  </p>
                  <p className="font-mono text-xs text-lamp/90 leading-relaxed">
                    Look at your clock—it is {visitorTime} right now. Only one
                    person knew why the thirteenth lamp was never meant to burn.
                  </p>
                </div>
              </div>
            )}
          </div>

          {/* Right column: Lamp stepper + CaseLedger */}
          <div className="lg:col-span-5 space-y-8">
            <div className="border-t border-line pt-4">
              <div className="flex items-center justify-between mb-3">
                <span className="label">Light the ring</span>
                <span className="font-mono text-xs text-lamp">
                  {allOut ? "Blackout" : `${litCount} of 13`}
                </span>
              </div>
              <div className="grid grid-cols-7 gap-1">
                {Array.from({ length: 13 }, (_, idx) => {
                  const num = idx + 1;
                  const active = !allOut && num <= litCount;
                  return (
                    <button
                      key={num}
                      type="button"
                      onClick={() => handleManualStep(num)}
                      className={`py-2 font-mono text-xs border transition-colors ${
                        num === 13 && allOut
                          ? "bg-ox/30 border-ox text-bone"
                          : active
                          ? "bg-lamp/15 border-lamp/60 text-lamp"
                          : "border-line text-muted hover:text-bone hover:border-bone/40"
                      }`}
                    >
                      {num}
                    </button>
                  );
                })}
              </div>
            </div>

            <CaseLedger
              product={CASE}
              onSignOut={() => onSelectCaseForCheckout("case-002")}
            />
          </div>
        </div>
      </div>
    </section>
  );
}
