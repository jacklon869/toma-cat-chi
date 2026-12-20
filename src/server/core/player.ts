import { type Player, CAT_TYPES, type CatType, UpgradeId, UPGRADE_IDS } from '../../shared/api';
import { redis } from '@devvit/web/server';
export function createNewPlayer(): Player {
  return {
    currency: 200000000,
    cats: [],
    catLimit: 5,
    upgrades: {
            extra_cat_slot: 0,
            currency_boost: 0,
            happiness_boost: 0,
    },
    offers: [],
    offerRefreshesAt: Date.now() + 43200000,
    lastUpdated: Date.now(),
  };
}

export async function loadPlayer(userId: string): Promise<Player | null> {
  const saved = await redis.get(`player:${userId}`);
  return saved ? (JSON.parse(saved) as Player) : null;
}

export async function savePlayer(userId: string, player: Player) {
  await redis.set(`player:${userId}`, JSON.stringify(player));
}

export async function isValidAdoptRequest(body: unknown) {
  if (typeof body !== 'object' || body === null) return false;

  const { id, type, cost, sold } = body as Record<string, unknown>
  if (sold == 'true' || typeof id != 'string') return false;
  if (typeof type !== 'string' || !CAT_TYPES.includes(type as CatType)) return false;
  if (typeof cost != 'number') return false;
  // const { name, type } = body as Record<string, unknown>;
  // if (typeof name !== 'string' || name.length > 20) return false;
  // if (typeof type !== 'string' || !CAT_TYPES.includes(type as CatType))
  //   return false;

  return true;
}

export async function isValidUpgradeRequest(body: unknown) {
    if (typeof body !== 'object' || body === null) return false;

    const { type, level } = body as Record<string, unknown>;
    if (typeof type !== 'string' || !(UPGRADE_IDS.includes(type as UpgradeId))) return false;
    if (typeof level !== 'number') return false;

    return true;
}
