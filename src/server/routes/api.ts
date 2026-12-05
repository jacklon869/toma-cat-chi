import { Hono } from 'hono';
import { context, redis, reddit } from '@devvit/web/server';
import { Cat, Player, NewCatResponse, CAT_COSTS } from '../../shared/api';
import {
  createNewPlayer,
  loadPlayer,
  savePlayer,
  isValidAdoptRequest,
} from '../core/player';

type ErrorResponse = {
  status: 'error';
  message: string;
};

export const api = new Hono();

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
  const player = await loadPlayer(userId);
  if (!player) {
    return c.json<ErrorResponse>(
      {
        status: 'error',
        message: 'Player not found',
      },
      404
    );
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

  if (!isValidAdoptRequest(body)) {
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

  if (player.currency < CAT_COSTS[type])
    return c.json<ErrorResponse>(
      { status: 'error', message: 'Not enough coins!' },
      400
    );
  const cat: Cat = {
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
