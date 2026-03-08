// src/hooks/useAuth.js
import { useEffect } from "react";
import { onAuthStateChanged } from "firebase/auth";
import { auth } from "../firebase";
import { useGameStore } from "../store/gameStore";

export function useAuth() {
  const setUser           = useGameStore((s) => s.setUser);
  const resetProgress     = useGameStore((s) => s.resetProgress);
  const loadFromFirestore = useGameStore((s) => s.loadFromFirestore);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (user) => {
      // Always reset first — wipes previous user's data from memory
      resetProgress();
      setUser(user);
      if (user) {
        // Then load this user's data fresh from Firestore
        await loadFromFirestore(user.uid);
      }
    });
    return unsub;
  }, [setUser, resetProgress, loadFromFirestore]);
}
