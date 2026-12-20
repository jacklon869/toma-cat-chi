import { Hono } from 'hono';
import { context, redis } from '@devvit/web/server';
import { Cat, Player, CatSlots, CAT_COSTS, checkBalance, UpgradeRequest, UPGRADE_CONFIGS, CAT_TYPES } from '../../shared/api';
import {
  createNewPlayer,
  loadPlayer,
  savePlayer,
  isValidAdoptRequest,
  isValidUpgradeRequest,
} from '../core/player';
import { randomInt } from 'crypto';

type ErrorResponse = {
  status: 'error';
  message: string;
};

function generateCatSlots() {
  const currOffers: CatSlots[] = [];
  for (let i = 0; i < 5; i++) {
    const catType = CAT_TYPES[randomInt(CAT_TYPES.length)]

    if (catType === undefined) {
      throw new Error('No cat type found');
    }
    const temp: CatSlots = {
      id: crypto.randomUUID(),
      type: catType,
      cost: randomInt(CAT_COSTS[catType], 1000 + 1),
      sold: false,
    }

    currOffers.push(temp)
  }
  return currOffers;
}

export const api = new Hono();

//Called when the play first clicks on play
api.get('/player', async (c) => {
  const { userId } = context;

  if (!userId) {
    return c.json<ErrorResponse>(
      {
        status: 'error',
        message: 'You must be logged in',
      },
      401
    );
  }

  //Checks Redis for the player's ID, and returns the stored object or creates a new one
  let player = await loadPlayer(userId);
  if (!player) {
    player = createNewPlayer();
    player.offers = generateCatSlots();
    await savePlayer(userId, player);
  }

  if (!Array.isArray(player.offers) || !Number.isFinite(player.offerRefreshesAt) || player.offerRefreshesAt <= Date.now()) {
    player.offers = generateCatSlots();
    player.offerRefreshesAt = Date.now() + 43200000;
    await savePlayer(userId, player);
  }

  return c.json<Player>(player);
});

//Allows the player to add a cat to the inventory
api.post('/player/adopt', async (c) => {
  const { userId } = context;

  if (!userId) {
    return c.json<ErrorResponse>(
      {
        status: 'error',
        message: 'You must be logged in',
      },
      401
    );
  }

  //Checks Redis for the player's ID, and returns the stored object if found
  let player = await loadPlayer(userId);
  if (!player) {
    return c.json<ErrorResponse>(
      {
        status: 'error',
        message: 'Player not found',
      },
      404);
  }

  //Checks that the request is in the proper format
  let body: unknown;
  try {
    body = await c.req.json();
  } catch {
    return c.json<ErrorResponse>(
      {
        status: 'error',
        message: 'Invalid JSON',
      },
      400
    );
  }

  if (!await isValidAdoptRequest(body)) {
    return c.json<ErrorResponse>(
      {
        status: 'error',
        message: 'Unexpected format!',
      },
      400
    );
  }

  //Returns an error if the player does not have enough currency
  const { id } = body as CatSlots;

  const offer = player.offers.find((offer) => offer.id === id);
  if (offer == null || offer.sold) return c.json<ErrorResponse> ({status: 'error', message: 'Id not found!'}, 400);
  if (!await checkBalance(player, offer.cost)) return c.json<ErrorResponse> ({status: 'error', message: 'Not enough coins!'}, 400);
  if (player.cats.length >= player.catLimit) return c.json<ErrorResponse>({status: 'error', message: 'Too many cats!'}, 401);
  const cat: Cat  = {
    id: crypto.randomUUID(),
    name: "Test",
    type: offer.type,
    happiness: 100,
    lastUpdated: Date.now(),
  };

  player.currency -= offer.cost;
  offer.sold = true;

  player.cats.push(cat);
  await savePlayer(userId, player);
  return c.json<Player>(player);
});

//Handles all of the player's upgrades
api.post("player/upgrades", async (c) => {
  const { userId } = context;
  if (!userId) {
    return c.json<ErrorResponse>({
      status: 'error',
      message: 'Must be logged in!',
    },
    401);
  }

  let player = await loadPlayer(userId);
  if (!player) return c.json<ErrorResponse>({status:'error', message:'Player not found!'}, 404);

  let body: unknown;
  try {
    body = await c.req.json();
  } catch {
    return c.json<ErrorResponse>({status: 'error', message: 'Invalid JSON!'}, 400);
  }

  if (!await isValidUpgradeRequest(body)) {
    return c.json<ErrorResponse>({status: 'error', message: 'Unexpected format!'}, 400);
  }

  const { type, level } = body as UpgradeRequest;
  const price = UPGRADE_CONFIGS[type].prices[level - 1];
  if (price === undefined) {
    return c.json<ErrorResponse>({status: 'error', message: 'Undefined level!'}, 400);
  }
  if (!await checkBalance(player, price)) {
    return c.json<ErrorResponse>({status: 'error', message: 'Not enough coins!'}, 400);
  }
  player.upgrades[type] = level;
  player.currency -= price;
  player.lastUpdated = Date.now();
  await savePlayer(userId, player);
  return c.json<Player>(player);
});


//For testing purposes. Deletes the current player's information
api.delete('/player/delete', async(c) => {
  const { userId } = context;
  if (!userId) {
    return c.json<ErrorResponse>({
      status: 'error',
      message: 'Must be logged in!',
    },
    401);
  }

  let player = await loadPlayer(userId);
  if (!player) return c.json<ErrorResponse>({status:'error', message:'Player not found!'}, 404);
  await redis.del(`player:${userId}`);
  return c.body(null, 204);
});