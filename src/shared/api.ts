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

export type CatType = 'Penguin' | 'TortoiseShell' | 'Black' | 'Orange' | 'Siamese';

export type Cat = {
  id: string;
  name: string;
  type: CatType;
  happiness: number;
  lastUpdated: number;
};

export type UpgradeId = 'extra_cat_slot' | 'currency_boost' | 'happiness_boost';

export type Player = {
  currency: number;
  cats: Cat[];
  upgrades: UpgradeId[];
  lastUpdated: number;
}

export type CatHappiness = {
  type: 'CatHappiness';

};