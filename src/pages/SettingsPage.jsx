// src/pages/SettingsPage.jsx
import { useGameStore } from "../store/gameStore";
import { useSound } from "../hooks/useSound";
import NeonButton from "../components/NeonButton";

const Toggle = ({ label, value, onChange, color = "#00ffcc" }) => (
  <div style={{
    display: "flex", alignItems: "center", justifyContent: "space-between",
    padding: "16px 20px", border: "1px solid rgba(0,255,200,0.1)",
    marginBottom: 10, background: "rgba(0,255,200,0.02)",
  }}>
    <div>
      <div style={{ fontSize: 12, letterSpacing: 3, color: "#00ffcc" }}>{label}</div>
    </div>
    <div onClick={onChange} style={{
      width: 52, height: 26, borderRadius: 13,
      background: value ? color : "rgba(0,255,200,0.1)",
      border: `1px solid ${value ? color : "rgba(0,255,200,0.2)"}`,
      cursor: "pointer", position: "relative", transition: "all 0.2s",
      boxShadow: value ? `0 0 12px ${color}44` : "none",
    }}>
      <div style={{
        width: 18, height: 18, borderRadius: "50%",
        background: value ? "#fff" : "rgba(0,255,200,0.3)",
        position: "absolute", top: 3,
        left: value ? 30 : 4, transition: "all 0.2s",
      }} />
    </div>
  </div>
);

const Slider = ({ label, value, onChange }) => (
  <div style={{ padding: "16px 20px", border: "1px solid rgba(0,255,200,0.1)", marginBottom: 10 }}>
    <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 10 }}>
      <div style={{ fontSize: 12, letterSpacing: 3, color: "#00ffcc" }}>{label}</div>
      <div style={{ fontSize: 11, letterSpacing: 2, color: "rgba(0,255,200,0.5)" }}>
        {Math.round(value * 100)}%
      </div>
    </div>
    <input type="range" min={0} max={1} step={0.05} value={value}
      onChange={(e) => onChange(parseFloat(e.target.value))}
      style={{
        width: "100%", appearance: "none", height: 3,
        background: `linear-gradient(to right, #00ffcc ${value * 100}%, rgba(0,255,200,0.15) 0%)`,
        outline: "none", cursor: "pointer",
      }} />
  </div>
);

export default function SettingsPage({ onNavigate }) {
  const settings       = useGameStore((s) => s.settings);
  const updateSettings = useGameStore((s) => s.updateSettings);
  const user           = useGameStore((s) => s.user);
  const highScore      = useGameStore((s) => s.highScore);
  const coins          = useGameStore((s) => s.coins);
  const { sfx, startBGM, stopBGM } = useSound();

  const toggle = (key) => {
    const newVal = !settings[key];
    updateSettings({ [key]: newVal });
    if (key === "bgm") { newVal ? startBGM() : stopBGM(); }
    sfx.nav();
  };

  return (
    <div style={{
      minHeight: "100vh", background: "#03040a",
      color: "#00ffcc", fontFamily: "'Courier New', monospace",
    }}>
      {/* Header */}
      <div style={{
        display: "flex", alignItems: "center", justifyContent: "space-between",
        padding: "16px 32px", borderBottom: "1px solid rgba(0,255,200,0.12)",
        background: "rgba(3,4,10,0.98)",
      }}>
        <NeonButton size="sm" onClick={() => onNavigate("title")} color="rgba(0,255,200,0.4)">← BACK</NeonButton>
        <div style={{ fontSize: 18, letterSpacing: 8, textShadow: "0 0 16px #00ffcc" }}>⬡ SETTINGS</div>
        <div style={{ width: 80 }} />
      </div>

      <div style={{ maxWidth: 520, margin: "40px auto", padding: "0 32px" }}>
        {/* Audio */}
        <div style={{ fontSize: 10, letterSpacing: 4, color: "rgba(0,255,200,0.4)", marginBottom: 14 }}>
          AUDIO
        </div>
        <Toggle label="BACKGROUND MUSIC" value={settings.bgm} onChange={() => toggle("bgm")} />
        <Toggle label="SOUND EFFECTS"    value={settings.sfx} onChange={() => toggle("sfx")} color="#ffd700" />
        <Slider label="MASTER VOLUME"    value={settings.volume}
          onChange={(v) => { updateSettings({ volume: v }); sfx.nav(); }} />

        {/* Controls reference */}
        <div style={{ fontSize: 10, letterSpacing: 4, color: "rgba(0,255,200,0.4)", margin: "28px 0 14px" }}>
          CONTROLS
        </div>
        {[
          ["MOVE",    "WASD / ARROW KEYS"],
          ["SHOOT",   "SPACE / Z"],
          ["PAUSE",   "ESC"],
        ].map(([action, keys]) => (
          <div key={action} style={{
            display: "flex", justifyContent: "space-between",
            padding: "12px 20px", border: "1px solid rgba(0,255,200,0.08)",
            marginBottom: 6, fontSize: 11, letterSpacing: 2,
          }}>
            <span style={{ color: "rgba(0,255,200,0.5)" }}>{action}</span>
            <span style={{ color: "#00ffcc" }}>{keys}</span>
          </div>
        ))}

        {/* Profile */}
        <div style={{ fontSize: 10, letterSpacing: 4, color: "rgba(0,255,200,0.4)", margin: "28px 0 14px" }}>
          PILOT PROFILE
        </div>
        <div style={{ padding: "20px", border: "1px solid rgba(0,255,200,0.12)", background: "rgba(0,255,200,0.02)" }}>
          {[
            ["CALLSIGN",    user?.displayName || "ANONYMOUS"],
            ["EMAIL",       user?.email || "—"],
            ["HIGH SCORE",  String(highScore).padStart(6, "0")],
            ["COINS",       `¢ ${coins}`],
          ].map(([label, value]) => (
            <div key={label} style={{
              display: "flex", justifyContent: "space-between",
              padding: "8px 0", borderBottom: "1px solid rgba(0,255,200,0.06)",
              fontSize: 11, letterSpacing: 2,
            }}>
              <span style={{ color: "rgba(0,255,200,0.4)" }}>{label}</span>
              <span style={{ color: "#00ffcc" }}>{value}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
