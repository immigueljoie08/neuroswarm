// src/pages/AuthPage.jsx
import { useState } from "react";
import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  updateProfile,
} from "firebase/auth";
import { auth } from "../firebase";
import NeonButton from "../components/NeonButton";

const S = {
  page: {
    minHeight: "100vh", display: "flex", flexDirection: "column",
    alignItems: "center", justifyContent: "center",
    background: "#03040a", fontFamily: "'Courier New', monospace", color: "#00ffcc",
    position: "relative", overflow: "hidden",
  },
  grid: {
    position: "absolute", inset: 0, pointerEvents: "none",
    backgroundImage:
      "linear-gradient(rgba(0,255,200,0.03) 1px, transparent 1px)," +
      "linear-gradient(90deg, rgba(0,255,200,0.03) 1px, transparent 1px)",
    backgroundSize: "40px 40px",
  },
  card: {
    position: "relative", zIndex: 1,
    border: "1px solid rgba(0,255,200,0.2)",
    padding: "44px 52px", minWidth: 360,
    background: "rgba(3,4,10,0.9)",
    boxShadow: "0 0 60px rgba(0,200,255,0.08)",
  },
  title: {
    fontSize: 36, fontWeight: "bold", letterSpacing: 8,
    textShadow: "0 0 24px #00ffcc, 0 0 50px #00e5ff",
    textAlign: "center", marginBottom: 4,
  },
  sub: {
    textAlign: "center", letterSpacing: 4, fontSize: 10,
    color: "rgba(0,255,200,0.4)", marginBottom: 36,
  },
  label: { fontSize: 10, letterSpacing: 3, color: "rgba(0,255,200,0.6)", marginBottom: 6 },
  input: {
    width: "100%", boxSizing: "border-box",
    background: "rgba(0,255,200,0.04)", border: "1px solid rgba(0,255,200,0.2)",
    color: "#00ffcc", fontFamily: "'Courier New', monospace",
    fontSize: 13, padding: "10px 14px", marginBottom: 18, outline: "none",
    letterSpacing: 1,
  },
  error: { color: "#ff4060", fontSize: 11, letterSpacing: 2, marginBottom: 12, textAlign: "center" },
  toggle: {
    textAlign: "center", marginTop: 20, fontSize: 11,
    color: "rgba(0,255,200,0.4)", letterSpacing: 2, cursor: "pointer",
  },
  credit: {
    position: "absolute", bottom: 20, left: 0, right: 0,
    textAlign: "center", fontSize: 10, letterSpacing: 3,
    color: "rgba(0,255,200,0.2)",
  },
};

export default function AuthPage() {
  const [mode,     setMode]     = useState("login"); // "login" | "signup"
  const [email,    setEmail]    = useState("");
  const [password, setPassword] = useState("");
  const [username, setUsername] = useState("");
  const [error,    setError]    = useState("");
  const [loading,  setLoading]  = useState(false);

  const handleSubmit = async () => {
    setError(""); setLoading(true);
    try {
      if (mode === "signup") {
        const cred = await createUserWithEmailAndPassword(auth, email, password);
        if (username) await updateProfile(cred.user, { displayName: username });
      } else {
        await signInWithEmailAndPassword(auth, email, password);
      }
    } catch (e) {
      const msgs = {
        "auth/email-already-in-use": "Email already registered.",
        "auth/invalid-email":        "Invalid email address.",
        "auth/weak-password":        "Password must be 6+ characters.",
        "auth/user-not-found":       "No account with that email.",
        "auth/wrong-password":       "Incorrect password.",
        "auth/invalid-credential":   "Invalid email or password.",
      };
      setError(msgs[e.code] || "Authentication failed.");
    }
    setLoading(false);
  };

  return (
    <div style={S.page}>
      <div style={S.grid} />

      {/* Floating particles backdrop */}
      <canvas id="auth-bg" style={{ position: "absolute", inset: 0, pointerEvents: "none", opacity: 0.3 }} />

      <div style={{ position: "relative", zIndex: 1, textAlign: "center", marginBottom: 40 }}>
        <div style={{ fontSize: 46, fontWeight: "bold", letterSpacing: 10,
          textShadow: "0 0 30px #00ffcc, 0 0 70px #00e5ff", color: "#00ffcc" }}>
          ⬡ NEURAL SWARM
        </div>
        <div style={{ letterSpacing: 6, fontSize: 11, color: "rgba(0,255,200,0.35)", marginTop: 6 }}>
          BOIDS AI · ARCADE SHOOTER · PORTFOLIO
        </div>
        <div style={{ letterSpacing: 4, fontSize: 10, color: "rgba(0,255,200,0.2)", marginTop: 4 }}>
          CREATED BY MIGUEL JOIE
        </div>
      </div>

      <div style={S.card}>
        <div style={S.title}>{mode === "login" ? "LOGIN" : "SIGN UP"}</div>
        <div style={S.sub}>{mode === "login" ? "WELCOME BACK, PILOT" : "JOIN THE FIGHT"}</div>

        {mode === "signup" && (
          <>
            <div style={S.label}>CALLSIGN</div>
            <input style={S.input} placeholder="Your username" value={username}
              onChange={(e) => setUsername(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && handleSubmit()} />
          </>
        )}

        <div style={S.label}>EMAIL</div>
        <input style={S.input} type="email" placeholder="pilot@neural.io" value={email}
          onChange={(e) => setEmail(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && handleSubmit()} />

        <div style={S.label}>PASSWORD</div>
        <input style={S.input} type="password" placeholder="••••••••" value={password}
          onChange={(e) => setPassword(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && handleSubmit()} />

        {error && <div style={S.error}>{error}</div>}

        <NeonButton onClick={handleSubmit} disabled={loading} style={{ width: "100%", marginTop: 4 }} size="md">
          {loading ? "CONNECTING..." : mode === "login" ? "LAUNCH" : "ENLIST"}
        </NeonButton>

        <div style={S.toggle}
          onClick={() => { setMode(mode === "login" ? "signup" : "login"); setError(""); }}>
          {mode === "login" ? "NO ACCOUNT? SIGN UP →" : "HAVE AN ACCOUNT? LOGIN →"}
        </div>
      </div>

      <div style={S.credit}>NEURAL SWARM © MIGUEL JOIE · ALL RIGHTS RESERVED</div>
    </div>
  );
}
