// src/hooks/useSound.js
// Pure Web Audio API — no external files needed.
// Generates all SFX procedurally and streams a simple BGM drone.

import { useRef, useEffect, useCallback } from "react";
import { useGameStore } from "../store/gameStore";

export function useSound() {
  const ctxRef  = useRef(null);
  const bgmRef  = useRef(null);   // oscillator nodes for BGM
  const settings = useGameStore((s) => s.settings);

  // Lazy-init AudioContext (must be after user gesture)
  const getCtx = useCallback(() => {
    if (!ctxRef.current) ctxRef.current = new (window.AudioContext || window.webkitAudioContext)();
    if (ctxRef.current.state === "suspended") ctxRef.current.resume();
    return ctxRef.current;
  }, []);

  // ── BGM ──────────────────────────────────────────────────────────────
  const startBGM = useCallback(() => {
    if (bgmRef.current) return;
    const ctx = getCtx();
    const master = ctx.createGain();
    master.gain.value = settings.bgm ? settings.volume * 0.25 : 0;
    master.connect(ctx.destination);

    // Deep pulsing bass drone
    const freqs   = [55, 82.5, 110, 137.5];
    const oscs    = freqs.map((f, i) => {
      const osc  = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type      = i % 2 === 0 ? "sawtooth" : "square";
      osc.frequency.value = f;
      gain.gain.value     = 0.08 - i * 0.015;
      osc.connect(gain); gain.connect(master);
      osc.start();
      return osc;
    });

    // LFO tremolo
    const lfo  = ctx.createOscillator();
    const lfoG = ctx.createGain();
    lfo.frequency.value = 0.4;
    lfoG.gain.value = 0.04;
    lfo.connect(lfoG);
    lfoG.connect(master.gain);
    lfo.start();

    bgmRef.current = { master, oscs, lfo };
  }, [getCtx, settings]);

  const stopBGM = useCallback(() => {
    if (!bgmRef.current) return;
    const { master, oscs, lfo } = bgmRef.current;
    oscs.forEach((o) => { try { o.stop(); } catch {} });
    try { lfo.stop(); } catch {}
    master.disconnect();
    bgmRef.current = null;
  }, []);

  // Keep BGM volume in sync with settings
  useEffect(() => {
    if (!bgmRef.current) return;
    bgmRef.current.master.gain.value = settings.bgm ? settings.volume * 0.25 : 0;
  }, [settings.bgm, settings.volume]);

  // ── SFX helpers ──────────────────────────────────────────────────────
  const playTone = useCallback((freq, type, duration, vol = 0.3, detune = 0) => {
    if (!settings.sfx) return;
    const ctx  = getCtx();
    const osc  = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type               = type;
    osc.frequency.value    = freq;
    osc.detune.value       = detune;
    gain.gain.setValueAtTime(vol * settings.volume, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + duration);
    osc.connect(gain); gain.connect(ctx.destination);
    osc.start(); osc.stop(ctx.currentTime + duration);
  }, [getCtx, settings]);

  const sfx = {
    shoot: ()  => { playTone(880, "square",   0.08, 0.2); playTone(440, "sawtooth", 0.06, 0.1); },
    hit:   ()  => { playTone(160, "sawtooth", 0.18, 0.4, -200); },
    coin:  ()  => { playTone(1200, "sine", 0.12, 0.25); setTimeout(() => playTone(1600, "sine", 0.1, 0.2), 60); },
    death: ()  => { [300, 200, 100].forEach((f, i) => setTimeout(() => playTone(f, "sawtooth", 0.3, 0.5), i * 120)); },
    wave:  ()  => { [440, 550, 660, 880].forEach((f, i) => setTimeout(() => playTone(f, "sine", 0.25, 0.3), i * 80)); },
    buy:   ()  => { playTone(660, "sine", 0.15, 0.3); setTimeout(() => playTone(880, "sine", 0.12, 0.2), 80); },
    nav:   ()  => playTone(400, "sine", 0.06, 0.15),
  };

  return { startBGM, stopBGM, sfx };
}
