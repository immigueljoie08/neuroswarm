// src/App.jsx
import { useGameStore } from "./store/gameStore";
import { useAuth } from "./hooks/useAuth";
import AuthPage     from "./pages/AuthPage";
import TitlePage    from "./pages/TitlePage";
import GamePage     from "./pages/GamePage";
import ShopPage     from "./pages/ShopPage";
import SettingsPage from "./pages/SettingsPage";
import { useState } from "react";

export default function App() {
  useAuth(); // sets up Firebase auth listener
  const user = useGameStore((s) => s.user);
  const [page, setPage] = useState("title");

  if (!user) return <AuthPage />;

  const nav = (p) => setPage(p);

  return (
    <>
      {page === "title"    && <TitlePage    onNavigate={nav} />}
      {page === "game"     && <GamePage     onNavigate={nav} />}
      {page === "shop"     && <ShopPage     onNavigate={nav} />}
      {page === "settings" && <SettingsPage onNavigate={nav} />}
    </>
  );
}
