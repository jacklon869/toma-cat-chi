import { Hono } from 'hono';
import { context, redis, reddit } from '@devvit/web/server';
import {
  Cat,
  DecrementResponse,
  IncrementResponse,
  InitResponse,
  Player,
  NewCatResponse,
  CAT_COSTS,
} from '../../shared/api';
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

api.get('/init', async (c) => {
  const { postId } = context;

  if (!postId) {
    console.error('API Init Error: postId not found in devvit context');
    return c.json<ErrorResponse>(
      {
        status: 'error',
        message: 'postId is required but missing from context',
      },
      400
    );
  }

  try {
    const [count, username] = await Promise.all([
      redis.get('count'),
      reddit.getCurrentUsername(),
    ]);

    return c.json<InitResponse>({
      type: 'init',
      postId: postId,
      count: count ? parseInt(count) : 0,
      username: username ?? 'anonymous',
    });
  } catch (error) {
    console.error(`API Init Error for post ${postId}:`, error);
    let errorMessage = 'Unknown error during initialization';
    if (error instanceof Error) {
      errorMessage = `Initialization failed: ${error.message}`;
    }
    return c.json<ErrorResponse>(
      { status: 'error', message: errorMessage },
      400
    );
  }
});

api.post('/increment', async (c) => {
  const { postId } = context;
  if (!postId) {
    return c.json<ErrorResponse>(
      {
        status: 'error',
        message: 'postId is required',
      },
      400
    );
  }

  const count = await redis.incrBy('count', 1);
  return c.json<IncrementResponse>({
    count,
    postId,
    type: 'increment',
  });
});

api.post('/decrement', async (c) => {
  const { postId } = context;
  if (!postId) {
    return c.json<ErrorResponse>(
      {
        status: 'error',
        message: 'postId is required',
      },
      400
    );
  }

  const count = await redis.incrBy('count', -1);
  return c.json<DecrementResponse>({
    count,
    postId,
    type: 'decrement',
  });
});

api.get('/player', async (c) => {
  const { userId } = context;

  if (!userId) {
    return c.json<ErrorResponse> (
      {
      status: 'error',
      message: 'You must be logged in'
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

api.post("/player/adopt", async(c) => {
  const { userId } = context;

  if (!userId) {
    return c.json<ErrorResponse> (
      {
      status: 'error',
      message: 'You must be logged in'
      },
      401
    );
  } 

  //Checks Redis for the player's ID, and returns the stored object if found
  const player = await loadPlayer(userId);
  if (!player) {
    return c.json<ErrorResponse> (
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
    return c.json<ErrorResponse>({
      status: 'error',
      message: 'Invalid JSON',
    }, 400);
  }

  if (!isValidAdoptRequest(body)) {
    return c.json<ErrorResponse>({
      status: 'error',
      message: 'Unexpected format!',
    }, 400);
  }

  //Returns an error if the player does not have enough currency
  const {name, type} = body as NewCatResponse;

  if (player.currency < CAT_COSTS[type]) return c.json<ErrorResponse> ({status: 'error', message: 'Not enough coins!'}, 400)
  const cat: Cat  = {
    id: crypto.randomUUID(),
    name: name.trim(),
    type: type,
    happiness: 100,
    lastUpdated: Date.now(),
  }

  player.cats.push(cat);
  await savePlayer(userId, player);
  return c.json<Player>(player);
});