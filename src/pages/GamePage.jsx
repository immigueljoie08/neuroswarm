// src/pages/GamePage.jsx
import { useState, useEffect, useRef, useCallback } from "react";
import { useGameStore } from "../store/gameStore";
import { useSound } from "../hooks/useSound";
import { buildInitialState, stepGame } from "../game/GameEngine";
import { drawFrame } from "../game/Renderer";
import NeonButton from "../components/NeonButton";

const W = 900, H = 600;

export default function GamePage({ onNavigate }) {
  const loadout      = useGameStore((s) => s.loadout);
  const addCoins     = useGameStore((s) => s.addCoins);
  const submitScore  = useGameStore((s) => s.submitScore);
  const saveToFirestore = useGameStore((s) => s.saveToFirestore);

  const canvasRef = useRef(null);
  const stateRef  = useRef(null);
  const keysRef   = useRef({});
  const rafRef    = useRef(null);

  const { sfx } = useSound();
  const [phase, setPhase] = useState("playing"); // playing | dead | wave_clear | paused
  const [ui, setUi]       = useState({ score: 0, lives: 3, wave: 1, enemies: 0, coins: 0 });

  const initWave = useCallback((wave) => {
    stateRef.current = buildInitialState(wave, loadout);
    setPhase("playing");
  }, [loadout]);

  const loop = useCallback(() => {
    const s = stateRef.current;
    if (!s) return;
    const ctx = canvasRef.current?.getContext("2d");
    if (!ctx) return;

    const result = stepGame(s, keysRef.current);

    // Sound triggers
    if (result?.sfx === "shoot") sfx.shoot();
    if (result?.sfx === "hit")   sfx.hit();
    if (result?.sfx === "coin")  sfx.coin();

    drawFrame(ctx, s);

    if (s.frameCount % 12 === 0) {
      setUi({
        score:   s.score,
        lives:   s.lives,
        wave:    s.wave,
        enemies: s.enemies.filter((e) => e.alive).length,
        coins:   s.sessionCoins || 0,
      });
    }

    if (s.lives <= 0) {
      sfx.death();
      submitScore(s.score);
      addCoins(s.sessionCoins || 0);
      saveToFirestore();
      setPhase("dead");
      return;
    }
    if (s.enemies.every((e) => !e.alive)) {
      sfx.wave();
      addCoins(s.sessionCoins || 0);
      submitScore(s.score);
      saveToFirestore();
      setPhase("wave_clear");
      return;
    }

    rafRef.current = requestAnimationFrame(loop);
  }, [sfx, submitScore, addCoins, saveToFirestore]);

  useEffect(() => {
    initWave(1);
  }, [initWave]);

  useEffect(() => {
    if (phase === "playing") {
      rafRef.current = requestAnimationFrame(loop);
    }
    return () => { if (rafRef.current) cancelAnimationFrame(rafRef.current); };
  }, [phase, loop]);

  useEffect(() => {
    const down = (e) => {
      keysRef.current[e.key] = true;
      if ([" ", "ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight"].includes(e.key)) e.preventDefault();
      if (e.key === "Escape") setPhase((p) => p === "paused" ? "playing" : "paused");
    };
    const up = (e) => { keysRef.current[e.key] = false; };
    // Fix stuck keys: clear all when window loses focus
    const clearAll = () => { keysRef.current = {}; };

    window.addEventListener("keydown", down);
    window.addEventListener("keyup", up);
    window.addEventListener("blur", clearAll);
    document.addEventListener("visibilitychange", clearAll);
    return () => {
      window.removeEventListener("keydown", down);
      window.removeEventListener("keyup", up);
      window.removeEventListener("blur", clearAll);
      document.removeEventListener("visibilitychange", clearAll);
    };
  }, []);

  const overlayBase = {
    position: "absolute", inset: 0,
    display: "flex", flexDirection: "column",
    alignItems: "center", justifyContent: "center",
    background: "rgba(3,4,10,0.88)",
    fontFamily: "'Courier New', monospace", color: "#00ffcc",
    backdropFilter: "blur(3px)",
  };

  return (
    <div style={{
      minHeight: "100vh", background: "#03040a",
      display: "flex", flexDirection: "column", alignItems: "center",
      justifyContent: "center", fontFamily: "'Courier New', monospace",
    }}>
      {/* Top bar */}
      <div style={{ width: W, display: "flex", justifyContent: "space-between",
        alignItems: "center", padding: "10px 0", marginBottom: 4 }}>
        <NeonButton size="sm" onClick={() => onNavigate("title")} color="rgba(0,255,200,0.4)">← MENU</NeonButton>
        <div style={{ display: "flex", gap: 32, fontSize: 11, letterSpacing: 3, color: "#00ffcc" }}>
          <span>WAVE {ui.wave}</span>
          <span style={{ color: "#ffd700" }}>¢ {ui.coins}</span>
          <span>SCORE {String(ui.score).padStart(6, "0")}</span>
          <span>LIVES {"●".repeat(ui.lives)}</span>
          <span style={{ color: "rgba(0,255,200,0.4)" }}>SWARM {ui.enemies}</span>
        </div>
        <NeonButton size="sm" onClick={() => setPhase((p) => p === "paused" ? "playing" : "paused")}
          color="rgba(0,255,200,0.4)">[ESC] PAUSE</NeonButton>
      </div>

      <div style={{ position: "relative", lineHeight: 0 }}>
        <canvas ref={canvasRef} width={W} height={H}
          style={{ display: "block", border: "1px solid rgba(0,255,200,0.15)",
            boxShadow: "0 0 40px rgba(0,200,255,0.08)" }} />

        {/* PAUSED */}
        {phase === "paused" && (
          <div style={overlayBase}>
            <div style={{ fontSize: 36, letterSpacing: 8, textShadow: "0 0 20px #00ffcc", marginBottom: 32 }}>PAUSED</div>
            <div style={{ display: "flex", gap: 16, flexDirection: "column", alignItems: "center" }}>
              <NeonButton onClick={() => setPhase("playing")} size="lg">RESUME</NeonButton>
              <NeonButton onClick={() => onNavigate("shop")} color="#ffd700">SHOP</NeonButton>
              <NeonButton onClick={() => onNavigate("title")} color="rgba(255,100,100,0.8)">QUIT</NeonButton>
            </div>
          </div>
        )}

        {/* DEAD */}
        {phase === "dead" && (
          <div style={overlayBase}>
            <div style={{ fontSize: 32, fontWeight: "bold", letterSpacing: 6,
              color: "#ff4060", textShadow: "0 0 30px #ff4060", marginBottom: 44,
              textAlign: "center" }}>
              SHIP DESTROYED
            </div>
            <div style={{ display: "flex", flexDirection: "column", alignItems: "center",
              gap: 8, marginBottom: 32, background: "rgba(255,60,96,0.06)",
              border: "1px solid rgba(255,60,96,0.15)", padding: "18px 40px" }}>
              <div style={{ fontSize: 11, letterSpacing: 3, color: "rgba(255,100,120,0.5)", marginBottom: 50 }}>FINAL SCORE</div>
              <div style={{ fontSize: 28, letterSpacing: 4, color: "#ff4060", marginBottom: 50 }}>{String(ui.score).padStart(6,"0")}</div>
              <div style={{ fontSize: 11, letterSpacing: 3, color: "#ffd700", marginTop: 4 }}>¢ +{ui.coins} COINS EARNED</div>
            </div>
            <div style={{ display: "flex", gap: 14 }}>
              <NeonButton color="#ff4060" onClick={() => initWave(1)} size="lg">RETRY</NeonButton>
              <NeonButton onClick={() => onNavigate("title")}>MENU</NeonButton>
            </div>
          </div>
        )}

        {/* WAVE CLEAR */}
        {phase === "wave_clear" && (
          <div style={overlayBase}>
            <div style={{ fontSize: 32, fontWeight: "bold", letterSpacing: 6,
              color: "#ffe040", textShadow: "0 0 30px #ffe040", marginBottom: 44,
              textAlign: "center" }}>
              WAVE {ui.wave} CLEARED
            </div>
            <div style={{ display: "flex", flexDirection: "column", alignItems: "center",
              gap: 8, marginBottom: 32, background: "rgba(255,224,64,0.06)",
              border: "1px solid rgba(255,224,64,0.15)", padding: "18px 40px" }}>
              <div style={{ fontSize: 11, letterSpacing: 3, color: "rgba(255,224,80,0.5)",  marginBottom: 50 }}>SCORE</div>
              <div style={{ fontSize: 28, letterSpacing: 4, color: "#ffe040", marginBottom: 50 }}>{String(ui.score).padStart(6,"0")}</div>
              <div style={{ fontSize: 11, letterSpacing: 3, color: "#ffd700", marginTop: 4 }}>¢ +{ui.coins} COINS EARNED</div>
            </div>
            <div style={{ display: "flex", gap: 14 }}>
              <NeonButton color="#ffe040" onClick={() => initWave(ui.wave + 1)} size="lg">NEXT WAVE</NeonButton>
              <NeonButton onClick={() => onNavigate("shop")} color="#ffd700">SHOP</NeonButton>
            </div>
          </div>
        )}
      </div>

      <div style={{ marginTop: 10, fontSize: 10, letterSpacing: 3, color: "rgba(0,255,200,0.2)" }}>
        WASD/ARROWS = MOVE · SPACE/Z = SHOOT · ESC = PAUSE
      </div>
    </div>
  );
}
