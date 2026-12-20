// Shared APIs between Client side and Server side
// shared/api.ts

// Shop
export type ShopCategory = 'Adopt' | 'Upgrades' | 'Items';

// --- Tab 1: Adopt a Cat ---
// Types of Cats
//This function checks if the player has enough coins to buy a cat
export async function checkBalance(player: Player, cost: number) {
  return player.currency >= cost;
}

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

//Type for cat slots
export type CatSlots = {
  id: string,
  type: CatType,
  cost: number,
  sold: boolean,
}

// --- Tab 2: Upgrades ---
// Types of Upgrades
export type UpgradeId = 'extra_cat_slot' | 'currency_boost' | 'happiness_boost';

export const MAX_UPGRADE_LEVEL = 5;

export type Player = {
  currency: number;
  cats: Cat[];
  catLimit: number;
  upgrades: Record<UpgradeId, number>;
  offers: CatSlots[];
  offerRefreshesAt: number;
  lastUpdated: number;
};

export type UpgradeRequest = {
  type: UpgradeId;
  level: number;
};

// shared/api.ts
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
    prices: [1, 1, 1, 1, 1],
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
