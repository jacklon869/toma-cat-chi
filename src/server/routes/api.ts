import { Hono } from 'hono';
import { context, redis } from '@devvit/web/server';
import { Cat, Player, NewCatResponse, CAT_COSTS, checkBalance, UpgradeRequest, UPGRADE_CONFIGS } from '../../shared/api';
import {
  createNewPlayer,
  loadPlayer,
  savePlayer,
  isValidAdoptRequest,
  isValidUpgradeRequest,
} from '../core/player';

type ErrorResponse = {
  status: 'error';
  message: string;
};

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
  const { name, type } = body as NewCatResponse;

  if (!await checkBalance(player, CAT_COSTS[type])) return c.json<ErrorResponse> ({status: 'error', message: 'Not enough coins!'}, 400)
  if (player.catLimit == player.cats.length) return c.json<ErrorResponse>({status: 'error', message: 'Too many cats!'}, 401);
  const cat: Cat  = {
    id: crypto.randomUUID(),
    name: name.trim(),
    type: type,
    happiness: 100,
    lastUpdated: Date.now(),
  };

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