export type InitResponse = {
  type: 'init';
  postId: string;
  count: number;
  username: string;
};

export type IncrementResponse = {
  type: 'increment';
  postId: string;
  count: number;
};

export type DecrementResponse = {
  type: 'decrement';
  postId: string;
  count: number;
};

export const CAT_TYPES = [
  'Penguin',
  'TortoiseShell',
  'Black',
  'Orange',
  'Siamese',
] as const;
export type CatType = (typeof CAT_TYPES)[number];

export type Cat = {
  id: string;
  name: string;
  type: CatType;
  happiness: number;
  lastUpdated: number;
};

export type CatHappiness = {
  type: 'CatHappiness';

};

export type NewCatResponse = {
  name: string;
  type: CatType;
};

export const CAT_COSTS: Record<CatType, number> = {
  'Penguin': 50,
  'TortoiseShell': 50,
  'Black': 50,
  'Orange': 50,
  'Siamese': 50,
};

export type UpgradeId = 'extra_cat_slot' | 'currency_boost' | 'happiness_boost';

export type Player = {
  currency: number;
  cats: Cat[];
  catLimit: number;
  upgrades: UpgradeId[];
  lastUpdated: number;
};

export type CatHappiness = {
  type: 'CatHappiness';
};

export type NewCatResponse = {
  name: string;
  cost: number;
  type: CatType;
};

// shared/api.ts
export const UPGRADE_IDS = [
  'extra_cat_slot',
  'currency_boost',
  'happiness_boost',
] as const;

export const MAX_UPGRADE_LEVEL = 5;

export interface UpgradeConfig {
  id: UpgradeId;
  label: string;
  unitLabel: string;
  bonusPerLevel: number;
  prices: readonly [number, number, number, number, number];
}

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
};
