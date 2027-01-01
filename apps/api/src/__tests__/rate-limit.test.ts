import { describe, it, expect, vi, afterEach } from "vitest";
import express from "express";
import type { Server } from "http";

const mockConnect = vi.fn().mockRejectedValue(new Error("Redis down"));
const mockOn = vi.fn();

vi.mock("../config", () => ({
  config: {
    redis: { url: "redis://localhost:6379" },
    rateLimit: { windowMs: 60_000, max: 100 },
  },
}));

vi.mock("redis", () => ({
  createClient: vi.fn(() => ({
    on: mockOn,
    connect: mockConnect,
    sendCommand: vi.fn(),
  })),
}));

vi.mock("../lib/logger", () => ({
  logger: {
    info: vi.fn(),
    warn: vi.fn(),
    error: vi.fn(),
    debug: vi.fn(),
  },
}));

import { globalLimiter, loginLimiter } from "../lib/rate-limit";

describe("rate-limit middleware", () => {
  let server: Server | null = null;

  afterEach(
    () =>
      new Promise<void>((resolve, reject) => {
        if (!server) return resolve();
        const s = server;
        server = null;
        s.close((err) => (err ? reject(err) : resolve()));
      }),
  );

  it("exports express RequestHandlers without top-level await failures", () => {
    expect(typeof globalLimiter).toBe("function");
    expect(typeof loginLimiter).toBe("function");
  });

  it("falls back to in-memory rate limiting when Redis is unavailable", async () => {
    const app = express();
    app.get("/ping", loginLimiter, (_req, res) => {
      res.json({ ok: true });
    });
    server = app.listen(0);
    const addr = server.address();
    if (!addr || typeof addr === "string") {
      throw new Error("Server not bound to TCP port");
    }

    const base = `http://127.0.0.1:${addr.port}/ping`;
    for (let i = 0; i < 5; i++) {
      const res = await fetch(base);
      expect(res.status).toBe(200);
    }

    const blocked = await fetch(base);
    expect(blocked.status).toBe(429);
    const body = (await blocked.json()) as { error: string };
    expect(body.error).toMatch(/too many login attempts/i);
    expect(mockConnect).toHaveBeenCalledTimes(1);
  });
});
