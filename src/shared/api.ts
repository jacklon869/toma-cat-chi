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

export const CAT_TYPES = ['Penguin', 'TortoiseShell', 'Black', 'Orange', 'Siamese'] as const;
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
  catLimit: number,
  upgrades: UpgradeId[];
  lastUpdated: number;
}