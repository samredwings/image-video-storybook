import type { RequestHandler } from "express";
import rateLimit, { type RateLimitRequestHandler } from "express-rate-limit";
import RedisStore, { type RedisReply } from "rate-limit-redis";
import { createClient, type RedisClientType } from "redis";
import { config } from "../config";
import { logger } from "./logger";

let redisClient: RedisClientType | null = null;
let storeInstance: RedisStore | null = null;
let initPromise: Promise<RedisStore | null> | null = null;

async function getStore(): Promise<RedisStore | null> {
  if (storeInstance) return storeInstance;
  if (initPromise) return initPromise;
  initPromise = (async () => {
    try {
      redisClient = createClient({ url: config.redis.url });
      redisClient.on("error", (err) => logger.error({ err }, "redis error"));
      await redisClient.connect();
      storeInstance = new RedisStore({
        sendCommand: (...args: string[]) =>
          redisClient!.sendCommand(args) as Promise<RedisReply>,
        prefix: "rl:",
      });
      return storeInstance;
    } catch (err) {
      logger.warn({ err }, "redis unavailable, using in-memory rate limit");
      return null;
    }
  })();
  return initPromise;
}

function makeLimiter(opts: {
  windowMs: number;
  max: number;
  message?: string;
  keyPrefix?: string;
}): RequestHandler {
  let limiterPromise: Promise<RateLimitRequestHandler> | null = null;

  const getLimiter = () => {
    if (!limiterPromise) {
      limiterPromise = getStore().then((store) =>
        rateLimit({
          windowMs: opts.windowMs,
          max: opts.max,
          standardHeaders: true,
          legacyHeaders: false,
          message: { error: opts.message ?? "Too many requests" },
          store: store ?? undefined,
          keyGenerator: (req) => `${opts.keyPrefix ?? "g"}:${req.ip ?? "anon"}`,
        }),
      );
    }
    return limiterPromise;
  };

  return (req, res, next) => {
    getLimiter()
      .then((limiter) => limiter(req, res, next))
      .catch(next);
  };
}

export const globalLimiter: RequestHandler = makeLimiter({
  windowMs: config.rateLimit.windowMs,
  max: config.rateLimit.max,
  keyPrefix: "g",
});

export const authLimiter: RequestHandler = makeLimiter({
  windowMs: 15 * 60_000,
  max: 10,
  keyPrefix: "auth",
});

export const loginLimiter: RequestHandler = makeLimiter({
  windowMs: 15 * 60_000,
  max: 5,
  message: "Too many login attempts. Try again later.",
  keyPrefix: "login",
});

export const aiLimiter: RequestHandler = makeLimiter({
  windowMs: 60_000,
  max: 20,
  keyPrefix: "ai",
});

export const uploadLimiter: RequestHandler = makeLimiter({
  windowMs: 60_000,
  max: 10,
  keyPrefix: "up",
});

