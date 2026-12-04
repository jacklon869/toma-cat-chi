import { type Player, CAT_TYPES, type CatType } from "../../shared/api";
import { redis } from '@devvit/web/server';
export function createNewPlayer(): Player {
    return {
        currency: 20,
        cats: [],
        catLimit: 5,
        upgrades: [],
        lastUpdated: Date.now(),
    };
}

export async function loadPlayer(userId: string): Promise<Player | null> {
    const saved = await redis.get(`player:${userId}`);
    return saved ? JSON.parse(saved) as Player : null;
}

export async function savePlayer(userId: string, player: Player) {
    await redis.set(`player:${userId}`, JSON.stringify(player));
}

export async function isValidAdoptRequest(body: unknown) {
    if (typeof body !== 'object' || body === null) return false;

    const { name, type } = body as Record<string, unknown>;
    if (typeof name !== 'string' || name.length > 20) return false;
    if (typeof type !== 'string' || !(CAT_TYPES.includes(type as CatType))) return false;

    return true
}