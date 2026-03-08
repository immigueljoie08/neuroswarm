# Neural Swarm — Project Structure

```
src/
├── main.jsx                  # App entry point
├── App.jsx                   # Router / auth wrapper
├── firebase.js               # Firebase config & init
│
├── store/
│   └── gameStore.js          # Zustand global state (auth, coins, settings, loadout)
│
├── hooks/
│   ├── useAuth.js            # Firebase auth hook
│   └── useSound.js           # Sound engine hook
│
├── utils/
│   ├── boids.js              # Boids / AI logic
│   ├── physics.js            # Vector math helpers
│   └── gameItems.js          # Shop items / skins / upgrades definitions
│
├── game/
│   ├── GameEngine.js         # Core loop, collision, spawning
│   ├── Renderer.js           # Canvas draw calls
│   └── AudioEngine.js        # Web Audio API BGM + SFX
│
├── pages/
│   ├── AuthPage.jsx          # Login / Signup
│   ├── TitlePage.jsx         # Title card, nav
│   ├── GamePage.jsx          # Canvas game wrapper
│   ├── ShopPage.jsx          # Skins + upgrades shop
│   └── SettingsPage.jsx      # BGM / SFX toggles, keybinds
│
└── components/
    ├── NeonButton.jsx        # Reusable styled button
    ├── HUD.jsx               # In-game overlay (score, lives, coins)
    ├── CoinDisplay.jsx       # Coin counter widget
    ├── SkinCard.jsx          # Shop skin item card
    └── UpgradeCard.jsx       # Shop upgrade item card
```

## Setup
1. `npm create vite@latest neural-swarm -- --template react`
2. `npm install firebase zustand`
3. Replace `src/firebase.js` with your Firebase project config
4. `npm run dev`
