// src/store/gameStore.js
import { create } from "zustand";
import { doc, setDoc, getDoc } from "firebase/firestore";
import { db } from "../firebase";

const DEFAULT_SETTINGS = { bgm: true, sfx: true, volume: 0.6 };
const DEFAULT_LOADOUT  = { skin: "default", gun: "basic", shield: "none", engine: "none" };

const FRESH_STATE = {
  coins:      0,
  highScore:  0,
  ownedItems: ["default", "basic"],
  loadout:    { ...DEFAULT_LOADOUT },
  settings:   { ...DEFAULT_SETTINGS },
};

export const useGameStore = create((set, get) => ({
  // ── Auth ──────────────────────────────────────────────────
  user: null,
  setUser: (user) => set({ user }),

  // Reset ALL player progress to defaults (called on logout)
  resetProgress: () => set({ ...FRESH_STATE }),

  // ── Player progress ───────────────────────────────────────
  coins: 0,
  highScore: 0,
  ownedItems: ["default", "basic"],   // item IDs the player owns
  loadout: { ...DEFAULT_LOADOUT },
  settings: { ...DEFAULT_SETTINGS },

  // ── Session (not persisted) ───────────────────────────────
  currentScore: 0,
  currentWave: 1,

  setCurrentScore: (s) => set({ currentScore: s }),
  setCurrentWave:  (w) => set({ currentWave: w }),

  // ── Settings ──────────────────────────────────────────────
  updateSettings: (patch) => {
    set((s) => ({ settings: { ...s.settings, ...patch } }));
    get().saveToFirestore();
  },

  // ── Loadout ───────────────────────────────────────────────
  equipItem: (slot, itemId) => {
    set((s) => ({ loadout: { ...s.loadout, [slot]: itemId } }));
    get().saveToFirestore();
  },

  // ── Shop ──────────────────────────────────────────────────
  buyItem: (item) => {
    const { coins, ownedItems } = get();
    if (coins < item.price || ownedItems.includes(item.id)) return false;
    set((s) => ({
      coins: s.coins - item.price,
      ownedItems: [...s.ownedItems, item.id],
    }));
    get().saveToFirestore();
    return true;
  },

  // ── Coins ─────────────────────────────────────────────────
  addCoins: (n) => {
    if (!n || n <= 0) return;
    const newCoins = get().coins + n;
    set({ coins: newCoins });
    // Save inline with the new value, bypassing stale closure
    const { user, highScore, ownedItems, loadout, settings } = get();
    if (!user) return;
    import("firebase/firestore").then(({ doc, setDoc }) => {
      setDoc(doc(db, "players", user.uid), {
        coins: newCoins, highScore, ownedItems, loadout, settings,
        updatedAt: Date.now(),
      }, { merge: true }).catch((e) => console.error("Coin save failed:", e));
    });
  },

  // ── Score ─────────────────────────────────────────────────
  submitScore: (score) => {
    const { highScore } = get();
    if (score <= highScore) return;
    set({ highScore: score });
    // Save inline with the new value
    const { user, coins, ownedItems, loadout, settings } = get();
    if (!user) return;
    import("firebase/firestore").then(({ doc, setDoc }) => {
      setDoc(doc(db, "players", user.uid), {
        coins, highScore: score, ownedItems, loadout, settings,
        updatedAt: Date.now(),
      }, { merge: true }).catch((e) => console.error("Score save failed:", e));
    });
  },

  // ── Firestore sync ────────────────────────────────────────
  saveToFirestore: async () => {
    const { user, coins, highScore, ownedItems, loadout, settings } = get();
    if (!user) return;
    try {
      await setDoc(doc(db, "players", user.uid), {
        coins, highScore, ownedItems, loadout, settings,
        updatedAt: Date.now(),
      }, { merge: true });
    } catch (e) {
      console.error("Firestore save failed:", e);
    }
  },

  loadFromFirestore: async (uid) => {
    try {
      const snap = await getDoc(doc(db, "players", uid));
      if (snap.exists()) {
        const data = snap.data();
        set({
          coins:      data.coins      ?? 0,
          highScore:  data.highScore  ?? 0,
          ownedItems: data.ownedItems ?? ["default", "basic"],
          loadout:    data.loadout    ?? DEFAULT_LOADOUT,
          settings:   data.settings   ?? DEFAULT_SETTINGS,
        });
      }
    } catch (e) {
      console.error("Firestore load failed:", e);
    }
  },
}));
