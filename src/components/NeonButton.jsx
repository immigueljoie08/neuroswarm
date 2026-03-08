// src/components/NeonButton.jsx
export default function NeonButton({ children, onClick, color = "#00ffcc", disabled = false, style = {}, size = "md" }) {
  const pad = size === "sm" ? "8px 22px" : size === "lg" ? "16px 52px" : "12px 38px";
  const fs  = size === "sm" ? 11 : size === "lg" ? 17 : 13;

  return (
    <button
      onClick={!disabled ? onClick : undefined}
      style={{
        padding: pad,
        background: "transparent",
        border: `2px solid ${disabled ? "#444" : color}`,
        color: disabled ? "#555" : color,
        fontFamily: "'Courier New', monospace",
        fontSize: fs,
        letterSpacing: 3,
        cursor: disabled ? "not-allowed" : "pointer",
        textTransform: "uppercase",
        boxShadow: disabled ? "none" : `0 0 16px ${color}44`,
        transition: "all 0.15s",
        position: "relative",
        overflow: "hidden",
        ...style,
      }}
      onMouseEnter={(e) => { if (!disabled) e.currentTarget.style.background = color + "18"; }}
      onMouseLeave={(e) => { if (!disabled) e.currentTarget.style.background = "transparent"; }}
    >
      {children}
    </button>
  );
}
