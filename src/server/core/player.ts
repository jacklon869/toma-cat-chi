import type { Player } from "../../shared/api.ts";

export function createNewPlayer(): Player {
    return {
        currency: 20,
        cats: [],
        upgrades: [],
        lastUpdated: Date.now(),
    };
}