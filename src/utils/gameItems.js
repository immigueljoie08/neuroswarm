// src/utils/gameItems.js
// All purchasable items in the game.
// Each item has: id, name, category, price, description, and stat modifiers.

export const SKINS = [
  {
    id: "default",
    name: "CYAN FIGHTER",
    price: 0,
    description: "Standard-issue neural combat ship.",
    color: "#00e5ff",
    glow: "#00e5ff",
    trailColor: "rgba(0,200,255,",
    free: true,
  },
  {
    id: "inferno",
    name: "INFERNO",
    price: 200,
    description: "Forged in dying stars. Leaves a fire trail.",
    color: "#ff6030",
    glow: "#ff4000",
    trailColor: "rgba(255,80,0,",
  },
  {
    id: "void",
    name: "VOID RUNNER",
    price: 350,
    description: "Cloaked in dark matter. Near invisible trails.",
    color: "#9060ff",
    glow: "#7030ff",
    trailColor: "rgba(120,0,255,",
  },
  {
    id: "aurora",
    name: "AURORA",
    price: 500,
    description: "Solar wind embodied. Rainbow pulse trail.",
    color: "#00ff88",
    glow: "#00ffaa",
    trailColor: "rgba(0,255,140,",
  },
  {
    id: "phantom",
    name: "PHANTOM",
    price: 750,
    description: "Ghost-class stealth hull. Silver death.",
    color: "#e0e0ff",
    glow: "#ffffff",
    trailColor: "rgba(200,200,255,",
  },
];

export const GUNS = [
  {
    id: "basic",
    name: "PLASMA RIFLE",
    price: 0,
    description: "Standard plasma bolt. Reliable.",
    slot: "gun",
    free: true,
    stats: { fireRate: 10, bulletSpeed: 9, bulletSize: 4, damage: 1, spread: 0 },
    color: "#ffe040",
  },
  {
    id: "rapid",
    name: "RAPIDFIRE",
    price: 180,
    description: "Triple fire rate. Smaller bolts.",
    slot: "gun",
    stats: { fireRate: 4, bulletSpeed: 10, bulletSize: 3, damage: 1, spread: 0 },
    color: "#ff8800",
  },
  {
    id: "shotgun",
    name: "SCATTER CANNON",
    price: 300,
    description: "5-way spread shot. Low range.",
    slot: "gun",
    stats: { fireRate: 18, bulletSpeed: 7, bulletSize: 5, damage: 1, spread: 5 },
    color: "#ff4060",
  },
  {
    id: "sniper",
    name: "HYPER RAIL",
    price: 450,
    description: "Penetrates all enemies. One shot.",
    slot: "gun",
    stats: { fireRate: 22, bulletSpeed: 16, bulletSize: 5, damage: 3, spread: 0, pierce: true },
    color: "#40ffff",
  },
  {
    id: "laser",
    name: "VOID LASER",
    price: 650,
    description: "Continuous beam. Maximum DPS.",
    slot: "gun",
    stats: { fireRate: 2, bulletSpeed: 12, bulletSize: 3, damage: 1, spread: 0, beam: true },
    color: "#cc00ff",
  },
];

export const SHIELDS = [
  {
    id: "none",
    name: "NO SHIELD",
    price: 0,
    description: "Living dangerously.",
    slot: "shield",
    free: true,
    stats: { extraLives: 0, invincibilityBonus: 0, deflect: false },
    color: "#555",
  },
  {
    id: "bumper",
    name: "BUMPER SHIELD",
    price: 150,
    description: "+1 extra life. Basic protection.",
    slot: "shield",
    stats: { extraLives: 1, invincibilityBonus: 30, deflect: false },
    color: "#40aaff",
  },
  {
    id: "reflector",
    name: "REFLECTOR",
    price: 400,
    description: "Deflects first hit per wave back as projectile.",
    slot: "shield",
    stats: { extraLives: 0, invincibilityBonus: 60, deflect: true },
    color: "#ffe040",
  },
  {
    id: "fortress",
    name: "FORTRESS",
    price: 700,
    description: "+3 lives. Heavy hull. Maximum protection.",
    slot: "shield",
    stats: { extraLives: 3, invincibilityBonus: 90, deflect: false },
    color: "#ff6040",
  },
];

export const ENGINES = [
  {
    id: "none",
    name: "STANDARD DRIVE",
    price: 0,
    description: "Factory default propulsion.",
    slot: "engine",
    free: true,
    stats: { speedBonus: 0, trailLength: 16 },
    color: "#555",
  },
  {
    id: "boost",
    name: "ION BOOST",
    price: 200,
    description: "+30% movement speed.",
    slot: "engine",
    stats: { speedBonus: 1.3, trailLength: 20 },
    color: "#00ff88",
  },
  {
    id: "phantom_drive",
    name: "PHANTOM DRIVE",
    price: 450,
    description: "+50% speed. Long chromatic trail.",
    slot: "engine",
    stats: { speedBonus: 1.5, trailLength: 28 },
    color: "#cc66ff",
  },
  {
    id: "warp",
    name: "WARP CORE",
    price: 800,
    description: "Double speed. Leaves a blinding trail.",
    slot: "engine",
    stats: { speedBonus: 2.0, trailLength: 36 },
    color: "#ffffff",
  },
];

export const ALL_ITEMS = [...SKINS, ...GUNS, ...SHIELDS, ...ENGINES];
export const getItem   = (id) => ALL_ITEMS.find((i) => i.id === id);

export const LOADOUT_SLOTS = [
  { slot: "skin",   label: "HULL SKIN",  items: SKINS   },
  { slot: "gun",    label: "WEAPON",     items: GUNS    },
  { slot: "shield", label: "SHIELD",     items: SHIELDS },
  { slot: "engine", label: "ENGINE",     items: ENGINES },
];
