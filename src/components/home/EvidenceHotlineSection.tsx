"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { Pause, Play, Volume2, VolumeX } from "lucide-react";
import { Container, SectionIntro } from "@/components/site/Layout";
import { track } from "@/lib/track";

interface TranscriptLine {
  time: string;
  speaker: string;
  line: string;
}

const TRANSCRIPT: TranscriptLine[] = [
  {
    time: "00:00",
    speaker: "Exchange",
    line: "Receiver clicks. Static hums on a Kallur trunk line.",
  },
  {
    time: "00:01",
    speaker: "Caller",
    line: "“You’re on the line? Good. Don’t write my name down.”",
  },
  {
    time: "00:02",
    speaker: "Caller",
    line: "“Devraj Hegde’s prayer room. Thirteen lamps were lit, not twelve.”",
  },
  {
    time: "00:04",
    speaker: "Caller",
    line: "“Check the ash before dawn.”",
  },
  {
    time: "00:05",
    speaker: "Exchange",
    line: "[ Line disconnected ]",
  },
];

const fmtTime = (s: number) => {
  if (!Number.isFinite(s) || s < 0) return "00:00";
  const mins = Math.floor(s / 60);
  const secs = Math.floor(s % 60);
  return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
};

export function EvidenceHotlineSection() {
  const audioRef = useRef<HTMLAudioElement>(null);
  const [playing, setPlaying] = useState(false);
  const [muted, setMuted] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [showTranscript, setShowTranscript] = useState(true);

  useEffect(() => {
    const el = audioRef.current;
    if (!el) return;

    const onTime = () => setCurrentTime(el.currentTime);
    const onMeta = () => setDuration(el.duration || 0);
    const onEnd = () => {
      setPlaying(false);
      setCurrentTime(0);
    };

    el.addEventListener("timeupdate", onTime);
    el.addEventListener("loadedmetadata", onMeta);
    el.addEventListener("ended", onEnd);
    return () => {
      el.removeEventListener("timeupdate", onTime);
      el.removeEventListener("loadedmetadata", onMeta);
      el.removeEventListener("ended", onEnd);
    };
  }, []);

  const togglePlay = async () => {
    const el = audioRef.current;
    if (!el) return;
    if (playing) {
      el.pause();
      setPlaying(false);
    } else {
      try {
        await el.play();
        setPlaying(true);
        track("hotline_play", { recording: "kallur-0214" });
      } catch {
        setPlaying(false);
      }
    }
  };

  const toggleMute = () => {
    const el = audioRef.current;
    if (!el) return;
    el.muted = !muted;
    setMuted(!muted);
  };

  const handleSeek = (e: React.ChangeEvent<HTMLInputElement>) => {
    const el = audioRef.current;
    if (!el) return;
    const next = Number(e.target.value);
    el.currentTime = next;
    setCurrentTime(next);
  };

  return (
    <section
      id="hotline"
      aria-labelledby="hotline-title"
      className="border-t border-hairline bg-obsidian py-28 sm:py-36"
    >
      <Container>
        <div className="grid gap-12 lg:grid-cols-12 lg:gap-16">
          <div className="lg:col-span-5">
            <SectionIntro
              eyebrow="The Evidence Hotline"
              title={<span id="hotline-title">Listen to the call.</span>}
              lede="An optional recording logged at 02:14 IST on the night of the Kallur incident. Playback never starts on its own—press play when you are ready."
            />
            <div className="mt-8">
              <Link href="/cases/the-thirteenth-thread" className="link-quiet text-sm text-ivory">
                Explore Case 002/2025 · The Thirteenth Thread
              </Link>
            </div>
          </div>

          <div className="lg:col-span-7">
            <div className="border border-hairline bg-obsidian-2 p-7 sm:p-10 space-y-6">
              <audio ref={audioRef} src="/audio/tipoff.wav" preload="metadata" />

              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-hairline pb-4">
                <div>
                  <p className="eyebrow text-accent-text">Recording 01 · Kallur Exchange</p>
                  <p className="headline mt-1 text-2xl">Anonymous Tip-Off (02:14 IST)</p>
                </div>
                <span className="meta">
                  {fmtTime(currentTime)} / {duration ? fmtTime(duration) : "00:06"}
                </span>
              </div>

              {/* Accessible playback controls */}
              <div className="flex items-center gap-4">
                <button
                  type="button"
                  onClick={togglePlay}
                  aria-label={playing ? "Pause recording" : "Play recording"}
                  className="flex h-12 w-12 shrink-0 items-center justify-center border border-ivory/40 bg-burgundy text-ivory transition-colors hover:bg-burgundy-2"
                >
                  {playing ? (
                    <Pause className="h-4 w-4" strokeWidth={1.6} />
                  ) : (
                    <Play className="h-4 w-4 translate-x-0.5" strokeWidth={1.6} />
                  )}
                </button>

                <div className="flex-1">
                  <label htmlFor="hotline-scrub" className="sr-only">
                    Recording progress
                  </label>
                  <input
                    id="hotline-scrub"
                    type="range"
                    min={0}
                    max={duration || 6}
                    step={0.1}
                    value={currentTime}
                    onChange={handleSeek}
                    className="w-full accent-[#641e2b] cursor-pointer"
                  />
                </div>

                <button
                  type="button"
                  onClick={toggleMute}
                  aria-label={muted ? "Unmute recording" : "Mute recording"}
                  className="flex h-10 w-10 shrink-0 items-center justify-center border border-hairline text-silver hover:border-ivory hover:text-ivory"
                >
                  {muted ? (
                    <VolumeX className="h-4 w-4" strokeWidth={1.5} />
                  ) : (
                    <Volume2 className="h-4 w-4" strokeWidth={1.5} />
                  )}
                </button>
              </div>

              {/* Transcript toggle & body */}
              <div className="border-t border-hairline pt-4">
                <button
                  type="button"
                  aria-expanded={showTranscript}
                  onClick={() => setShowTranscript((v) => !v)}
                  className="text-xs uppercase tracking-[0.16em] text-silver hover:text-ivory"
                >
                  {showTranscript ? "Hide transcript" : "Read transcript"}
                </button>

                {showTranscript && (
                  <ol className="mt-4 space-y-3 border-l border-hairline pl-4">
                    {TRANSCRIPT.map((entry, idx) => (
                      <li key={idx} className="text-sm leading-relaxed">
                        <span className="meta mr-3">{entry.time}</span>
                        <span className="text-xs uppercase tracking-[0.14em] text-silver mr-2">
                          {entry.speaker}:
                        </span>
                        <span className="text-ivory/85">{entry.line}</span>
                      </li>
                    ))}
                  </ol>
                )}
              </div>
            </div>
          </div>
        </div>
      </Container>
    </section>
  );
}
