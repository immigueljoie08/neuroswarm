// src/pages/TitlePage.jsx
import { useState, useEffect, useRef } from "react";
import { signOut } from "firebase/auth";
import { auth } from "../firebase";
import { useGameStore } from "../store/gameStore";
import { useSound } from "../hooks/useSound";
import NeonButton from "../components/NeonButton";

const W = 600, H = 340;

export default function TitlePage({ onNavigate }) {
  const user       = useGameStore((s) => s.user);
  const coins      = useGameStore((s) => s.coins);
  const highScore  = useGameStore((s) => s.highScore);
  const settings   = useGameStore((s) => s.settings);
  const resetProgress = useGameStore((s) => s.resetProgress);
  const canvasRef  = useRef(null);
  const { startBGM, stopBGM, sfx } = useSound();
  const [started, setStarted] = useState(false);

  // Animated title background
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    let raf;
    const particles = Array.from({ length: 60 }, () => ({
      x: Math.random() * W, y: Math.random() * H,
      vx: (Math.random() - 0.5) * 0.5, vy: (Math.random() - 0.5) * 0.5,
      r: Math.random() * 2 + 0.5, a: Math.random(),
    }));

    const draw = () => {
      ctx.fillStyle = "#03040a"; ctx.fillRect(0, 0, W, H);
      // grid
      ctx.strokeStyle = "rgba(0,255,200,0.04)"; ctx.lineWidth = 1;
      for (let x = 0; x < W; x += 40) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, H); ctx.stroke(); }
      for (let y = 0; y < H; y += 40) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke(); }
      // particles
      particles.forEach((p) => {
        p.x += p.vx; p.y += p.vy; p.a += 0.01;
        if (p.x < 0) p.x = W; if (p.x > W) p.x = 0;
        if (p.y < 0) p.y = H; if (p.y > H) p.y = 0;
        ctx.fillStyle = `rgba(0,255,200,${0.15 + 0.1 * Math.sin(p.a)})`;
        ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2); ctx.fill();
      });
      raf = requestAnimationFrame(draw);
    };
    draw();
    return () => cancelAnimationFrame(raf);
  }, []);

  const handleStart = () => {
    if (!started) { startBGM(); setStarted(true); }
    sfx.nav();
    onNavigate("game");
  };

  return (
    <div style={{
      minHeight: "100vh", background: "#03040a",
      display: "flex", flexDirection: "column", alignItems: "center",
      justifyContent: "center", fontFamily: "'Courier New', monospace",
    }}>
      {/* Header bar */}
      <div style={{
        position: "fixed", top: 0, left: 0, right: 0,
        display: "flex", alignItems: "center", justifyContent: "space-between",
        padding: "12px 28px", borderBottom: "1px solid rgba(0,255,200,0.1)",
        background: "rgba(3,4,10,0.95)", zIndex: 100,
      }}>
        <div style={{ fontSize: 14, letterSpacing: 4, color: "#00ffcc" }}>⬡ NEURAL SWARM</div>
        <div style={{ display: "flex", alignItems: "center", gap: 24 }}>
          <span style={{ color: "#ffd700", fontSize: 12, letterSpacing: 2 }}>¢ {coins}</span>
          <span style={{ color: "rgba(0,255,200,0.5)", fontSize: 11, letterSpacing: 2 }}>
            {user?.displayName || user?.email?.split("@")[0] || "PILOT"}
          </span>
          <button onClick={() => { resetProgress(); stopBGM(); signOut(auth); }}
            style={{ background: "transparent", border: "none", color: "rgba(0,255,200,0.3)",
              cursor: "pointer", fontSize: 11, letterSpacing: 2, fontFamily: "inherit" }}>
            LOGOUT
          </button>
        </div>
      </div>

      {/* Title canvas */}
      <div style={{ position: "relative", marginBottom: 32 }}>
        <canvas ref={canvasRef} width={W} height={H}
          style={{ display: "block", border: "1px solid rgba(0,255,200,0.15)",
            boxShadow: "0 0 60px rgba(0,200,255,0.1)" }} />
        {/* Title overlay */}
        <div style={{
          position: "absolute", inset: 0, display: "flex", flexDirection: "column",
          alignItems: "center", justifyContent: "center",
        }}>
          <div style={{ fontSize: 56, fontWeight: "bold", letterSpacing: 10,
            textShadow: "0 0 30px #00ffcc, 0 0 80px #00e5ff, 0 0 120px #0066ff",
            color: "#00ffcc", fontFamily: "'Courier New', monospace", lineHeight: 1 }}>
            NEURAL
          </div>
          <div style={{ fontSize: 56, fontWeight: "bold", letterSpacing: 14,
            textShadow: "0 0 30px #00ffcc, 0 0 80px #00e5ff",
            color: "#00e5ff", fontFamily: "'Courier New', monospace", lineHeight: 1 }}>
            SWARM
          </div>
          <div style={{ marginTop: 14, fontSize: 10, letterSpacing: 5,
            color: "rgba(0,255,200,0.4)" }}>
            BOIDS AI · PATTERN LEARNING · ARCADE
          </div>
          <div style={{ marginTop: 6, fontSize: 9, letterSpacing: 4, color: "rgba(0,255,200,0.2)" }}>
            CREATED BY MIGUEL JOIE
          </div>
          {highScore > 0 && (
            <div style={{ marginTop: 18, fontSize: 11, letterSpacing: 3, color: "rgba(255,215,0,0.6)" }}>
              HIGH SCORE: {String(highScore).padStart(6, "0")}
            </div>
          )}
        </div>
      </div>

      {/* Nav buttons */}
      <div style={{ display: "flex", gap: 16, flexWrap: "wrap", justifyContent: "center" }}>
        <NeonButton onClick={handleStart} size="lg">PLAY</NeonButton>
        <NeonButton onClick={() => { sfx.nav(); onNavigate("shop"); }} color="#ffd700">SHOP</NeonButton>
        <NeonButton onClick={() => { sfx.nav(); onNavigate("settings"); }} color="#aaaaff">SETTINGS</NeonButton>
      </div>

      <div style={{ marginTop: 28, fontSize: 9, letterSpacing: 3, color: "rgba(0,255,200,0.15)" }}>
        NEURAL SWARM © MIGUEL JOIE
      </div>
    </div>
  );
}
