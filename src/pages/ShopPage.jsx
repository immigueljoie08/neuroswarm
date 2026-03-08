// src/pages/ShopPage.jsx
import { useState } from "react";
import { useGameStore } from "../store/gameStore";
import { useSound } from "../hooks/useSound";
import { LOADOUT_SLOTS, getItem } from "../utils/gameItems";
import NeonButton from "../components/NeonButton";

export default function ShopPage({ onNavigate }) {
  const coins      = useGameStore((s) => s.coins);
  const ownedItems = useGameStore((s) => s.ownedItems);
  const loadout    = useGameStore((s) => s.loadout);
  const buyItem    = useGameStore((s) => s.buyItem);
  const equipItem  = useGameStore((s) => s.equipItem);
  const { sfx }    = useSound();

  const [activeTab, setActiveTab] = useState("skin");
  const [feedback, setFeedback]   = useState(null);

  const currentSlot = LOADOUT_SLOTS.find((s) => s.slot === activeTab);

  const handleBuy = (item) => {
    const ok = buyItem(item);
    if (ok) { sfx.buy(); setFeedback({ msg: `PURCHASED: ${item.name}`, color: "#00ffcc" }); }
    else     { sfx.hit(); setFeedback({ msg: "NOT ENOUGH COINS", color: "#ff4060" }); }
    setTimeout(() => setFeedback(null), 2000);
  };

  const handleEquip = (item) => {
    equipItem(item.slot || activeTab, item.id);
    sfx.nav();
    setFeedback({ msg: `EQUIPPED: ${item.name}`, color: "#ffd700" });
    setTimeout(() => setFeedback(null), 1500);
  };

  return (
    <div style={{
      minHeight: "100vh", background: "#03040a",
      color: "#00ffcc", fontFamily: "'Courier New', monospace",
      padding: "0 0 40px",
    }}>
      {/* Header */}
      <div style={{
        display: "flex", alignItems: "center", justifyContent: "space-between",
        padding: "16px 32px", borderBottom: "1px solid rgba(0,255,200,0.12)",
        background: "rgba(3,4,10,0.98)",
        position: "sticky", top: 0, zIndex: 10,
      }}>
        <NeonButton size="sm" onClick={() => onNavigate("title")} color="rgba(0,255,200,0.4)">← BACK</NeonButton>
        <div style={{ fontSize: 18, letterSpacing: 8, textShadow: "0 0 16px #00ffcc" }}>⬡ ARMORY</div>
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <span style={{ color: "#ffd700", fontSize: 16, letterSpacing: 2 }}>¢ {coins}</span>
        </div>
      </div>

      {/* Feedback toast */}
      {feedback && (
        <div style={{
          position: "fixed", top: 70, left: "50%", transform: "translateX(-50%)",
          background: "rgba(3,4,10,0.95)", border: `1px solid ${feedback.color}`,
          color: feedback.color, padding: "10px 28px", letterSpacing: 3, fontSize: 12,
          zIndex: 100, boxShadow: `0 0 20px ${feedback.color}44`,
        }}>
          {feedback.msg}
        </div>
      )}

      {/* Tabs */}
      <div style={{ display: "flex", gap: 2, padding: "20px 32px 0" }}>
        {LOADOUT_SLOTS.map((slot) => (
          <button key={slot.slot} onClick={() => { setActiveTab(slot.slot); sfx.nav(); }}
            style={{
              padding: "10px 24px", background: "transparent", cursor: "pointer",
              fontFamily: "'Courier New', monospace", fontSize: 11, letterSpacing: 3,
              border: "1px solid",
              borderColor:  activeTab === slot.slot ? "#00ffcc" : "rgba(0,255,200,0.2)",
              color:        activeTab === slot.slot ? "#00ffcc" : "rgba(0,255,200,0.35)",
              boxShadow:    activeTab === slot.slot ? "0 0 12px rgba(0,255,200,0.2)" : "none",
              transition: "all 0.15s",
            }}>
            {slot.label}
          </button>
        ))}
      </div>

      {/* Equipped status */}
      <div style={{ padding: "16px 32px 8px", fontSize: 10, letterSpacing: 3, color: "rgba(0,255,200,0.35)" }}>
        EQUIPPED: {getItem(loadout[activeTab])?.name || "NONE"}
      </div>

      {/* Items grid */}
      <div style={{
        display: "grid",
        gridTemplateColumns: "repeat(auto-fill, minmax(260px, 1fr))",
        gap: 16, padding: "0 32px",
      }}>
        {currentSlot?.items.map((item) => {
          const owned    = ownedItems.includes(item.id);
          const equipped = loadout[activeTab] === item.id;
          return (
            <ItemCard
              key={item.id} item={item}
              owned={owned} equipped={equipped} coins={coins}
              onBuy={handleBuy} onEquip={handleEquip}
            />
          );
        })}
      </div>
    </div>
  );
}

function ItemCard({ item, owned, equipped, coins, onBuy, onEquip }) {
  const canAfford = coins >= item.price;
  const isFree    = item.free || item.price === 0;

  const borderColor = equipped ? item.color : owned ? "rgba(0,255,200,0.25)" : "rgba(0,255,200,0.1)";
  const glowShadow  = equipped ? `0 0 20px ${item.color}44` : "none";

  return (
    <div style={{
      border: `1px solid ${borderColor}`,
      background: equipped ? `${item.color}08` : "rgba(3,4,10,0.8)",
      padding: "20px 22px", transition: "all 0.2s",
      boxShadow: glowShadow,
    }}>
      {/* Color preview */}
      <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 12 }}>
        <div style={{
          width: 36, height: 36, borderRadius: "50%",
          background: `radial-gradient(circle, ${item.color}, transparent)`,
          border: `2px solid ${item.color}`,
          boxShadow: `0 0 12px ${item.color}66`,
          flexShrink: 0,
        }} />
        <div>
          <div style={{ fontSize: 13, letterSpacing: 3, color: item.color, fontWeight: "bold" }}>
            {item.name}
          </div>
          {equipped && (
            <div style={{ fontSize: 9, letterSpacing: 3, color: item.color, opacity: 0.7 }}>● EQUIPPED</div>
          )}
        </div>
      </div>

      <div style={{ fontSize: 10, letterSpacing: 1, color: "rgba(0,255,200,0.45)", marginBottom: 14, lineHeight: 1.6 }}>
        {item.description}
      </div>

      {/* Stats */}
      {item.stats && Object.keys(item.stats).length > 0 && (
        <div style={{ marginBottom: 14, padding: "8px 10px", background: "rgba(0,255,200,0.03)",
          border: "1px solid rgba(0,255,200,0.06)", fontSize: 9, letterSpacing: 2, color: "rgba(0,255,200,0.4)" }}>
          {Object.entries(item.stats).map(([k, v]) => (
            <div key={k} style={{ marginBottom: 2 }}>
              {k.toUpperCase().replace(/([A-Z])/g, " $1")}: {String(v)}
            </div>
          ))}
        </div>
      )}

      {/* Price & actions */}
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
        <div style={{ color: isFree ? "rgba(0,255,200,0.4)" : "#ffd700", fontSize: 13, letterSpacing: 2 }}>
          {isFree ? "FREE" : `¢ ${item.price}`}
        </div>
        {owned ? (
          <NeonButton size="sm" color={equipped ? item.color : "#00ffcc"}
            onClick={() => !equipped && onEquip(item)} disabled={equipped}>
            {equipped ? "EQUIPPED" : "EQUIP"}
          </NeonButton>
        ) : (
          <NeonButton size="sm" color={canAfford ? "#ffd700" : "#555"}
            onClick={() => canAfford && onBuy(item)} disabled={!canAfford}>
            {canAfford ? "BUY" : "LOCKED"}
          </NeonButton>
        )}
      </div>
    </div>
  );
}
