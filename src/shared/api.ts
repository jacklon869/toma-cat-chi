// Shared APIs between Client side and Server side
// shred/api.ts

// Player Object and Fields
export type Player = {
  currency: number;
  cats: Cat[];
  catLimit: number;
  upgrades: UpgradeId[];
  lastUpdated: number;
};

// Shop
export type ShopCategory = 'Adopt' | 'Upgrades' | 'Items';

// --- Tab 1: Adopt a Cat ---
// Types of Cats
export const CAT_TYPES = [
  'Penguin',
  'TortoiseShell',
  'Black',
  'Orange',
  'Siamese',
] as const;
export type CatType = (typeof CAT_TYPES)[number];

// Cat Object and Fields
export type Cat = {
  id: string;
  name: string;
  type: CatType;
  happiness: number;
  lastUpdated: number;
};

// Happiness of Cat
export type CatHappiness = {
  type: 'CatHappiness';
};

// Request upon adopting a new cat
export type NewCatResponse = {
  name: string;
  type: CatType;
};

// Costs of each Cat
export const CAT_COSTS: Record<CatType, number> = {
  'Penguin': 50,
  'TortoiseShell': 50,
  'Black': 50,
  'Orange': 50,
  'Siamese': 50,
};

// --- Tab 2: Upgrades ---
// Types of Upgrades
export type UpgradeId = 'extra_cat_slot' | 'currency_boost' | 'happiness_boost';

// Maximum upgrade level
export const MAX_UPGRADE_LEVEL = 5;

// Array of Possible Upgrades
export const UPGRADE_IDS = [
  'extra_cat_slot',
  'currency_boost',
  'happiness_boost',
] as const;

// Inteface for Upgrade Configuration
export interface UpgradeConfig {
  id: UpgradeId;
  label: string;
  unitLabel: string;
  bonusPerLevel: number;
  prices: readonly [number, number, number, number, number];
}

// Array of Upgrades and their configurations
export const UPGRADE_CONFIGS: Record<UpgradeId, UpgradeConfig> = {
  extra_cat_slot: {
    id: 'extra_cat_slot',
    label: 'Cat Slots',
    unitLabel: '+1',
    bonusPerLevel: 1,
    prices: [50, 100, 200, 400, 800],
  },
  currency_boost: {
    id: 'currency_boost',
    label: 'Currency Boost',
    unitLabel: '+%',
    bonusPerLevel: 10,
    prices: [40, 80, 160, 320, 640],
  },
  happiness_boost: {
    id: 'happiness_boost',
    label: 'Happiness Boost',
    unitLabel: '+%',
    bonusPerLevel: 10,
    prices: [40, 80, 160, 320, 640],
  },

  // --- Tab 3: Items ---
};
