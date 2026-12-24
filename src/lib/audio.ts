"use client";

import { Howl, Howler } from "howler";

class GreyfilesAudioManager {
  private ringtone: Howl | null = null;
  private tipoff: Howl | null = null;
  private lampFlicker: Howl | null = null;
  private roomTone: Howl | null = null;
  private muted = false;

  private ensureInit() {
    if (typeof window === "undefined") return;
    if (!this.ringtone) {
      this.ringtone = new Howl({
        src: ["/audio/ringtone.wav"],
        loop: true,
        volume: 0.55,
      });
    }
    if (!this.tipoff) {
      this.tipoff = new Howl({
        src: ["/audio/tipoff.wav"],
        loop: false,
        volume: 0.8,
      });
    }
    if (!this.lampFlicker) {
      this.lampFlicker = new Howl({
        src: ["/audio/lamp-flicker.wav"],
        loop: false,
        volume: 0.65,
      });
    }
    if (!this.roomTone) {
      this.roomTone = new Howl({
        src: ["/audio/room-tone.wav"],
        loop: true,
        volume: 0.25,
      });
    }
  }

  public setMuted(mute: boolean) {
    this.muted = mute;
    Howler.mute(mute);
  }

  public isMuted(): boolean {
    return this.muted;
  }

  public playRingtone() {
    this.ensureInit();
    if (this.ringtone && !this.ringtone.playing()) {
      this.ringtone.play();
    }
  }

  public stopRingtone() {
    this.ringtone?.stop();
  }

  public playTipoff(onEnd?: () => void) {
    this.ensureInit();
    this.stopRingtone();
    if (!this.tipoff) {
      onEnd?.();
      return;
    }
    this.tipoff.off("end");
    if (onEnd) {
      this.tipoff.once("end", onEnd);
    }
    this.tipoff.play();
  }

  public stopTipoff() {
    this.tipoff?.stop();
  }

  public playLampFlicker() {
    this.ensureInit();
    this.lampFlicker?.play();
  }

  public startRoomTone() {
    this.ensureInit();
    if (this.roomTone && !this.roomTone.playing()) {
      this.roomTone.fade(0, 0.25, 1600);
      this.roomTone.play();
    }
  }

  public stopAll() {
    this.ringtone?.stop();
    this.tipoff?.stop();
    this.lampFlicker?.stop();
    this.roomTone?.stop();
  }

  /** Lightweight procedural tactile click/paper sound via Web Audio API */
  public playTactile(type: "click" | "paper" | "thud" | "chime" = "click") {
    if (this.muted || typeof window === "undefined") return;
    try {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext })
          .webkitAudioContext;
      if (!AudioCtx) return;
      const ctx = new AudioCtx();
      const now = ctx.currentTime;

      if (type === "click") {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = "triangle";
        osc.frequency.setValueAtTime(780, now);
        osc.frequency.exponentialRampToValueAtTime(160, now + 0.045);
        gain.gain.setValueAtTime(0.12, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.05);
        osc.connect(gain).connect(ctx.destination);
        osc.start(now);
        osc.stop(now + 0.055);
      } else if (type === "paper") {
        const bufferSize = Math.floor(ctx.sampleRate * 0.09);
        const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
        const data = buffer.getChannelData(0);
        for (let i = 0; i < bufferSize; i++) {
          data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (bufferSize * 0.35));
        }
        const src = ctx.createBufferSource();
        src.buffer = buffer;
        const filter = ctx.createBiquadFilter();
        filter.type = "bandpass";
        filter.frequency.value = 1800;
        const gain = ctx.createGain();
        gain.gain.value = 0.14;
        src.connect(filter).connect(gain).connect(ctx.destination);
        src.start(now);
      } else if (type === "thud") {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = "sine";
        osc.frequency.setValueAtTime(110, now);
        osc.frequency.exponentialRampToValueAtTime(38, now + 0.18);
        gain.gain.setValueAtTime(0.22, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.2);
        osc.connect(gain).connect(ctx.destination);
        osc.start(now);
        osc.stop(now + 0.22);
      } else if (type === "chime") {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = "sine";
        osc.frequency.setValueAtTime(528, now);
        gain.gain.setValueAtTime(0.09, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.35);
        osc.connect(gain).connect(ctx.destination);
        osc.start(now);
        osc.stop(now + 0.36);
      }

      setTimeout(() => {
        ctx.close().catch(() => {});
      }, 450);
    } catch {
      // Ignore Web Audio errors on restricted devices
    }
  }
}

export const audioManager = new GreyfilesAudioManager();
