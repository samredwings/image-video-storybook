import { describe, it, expect, vi, beforeEach } from "vitest";

vi.mock("redis", () => ({
  createClient: vi.fn(() => ({
    on: vi.fn(),
    connect: vi.fn().mockRejectedValue(new Error("Redis unavailable")),
    get: vi.fn(),
    set: vi.fn(),
  })),
}));

vi.mock("../utils/ai-provider", () => ({
  generateText: vi.fn(),
}));

import { generateText } from "../utils/ai-provider";
import {
  createSession,
  getSession,
  processAction,
} from "../utils/sex-game-engine";

const mockedGenerateText = vi.mocked(generateText);

describe("sex-game-engine async session management", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.spyOn(console, "warn").mockImplementation(() => {});
  });

  it("createSession returns a Promise resolving to a stored session retrievable by getSession", async () => {
    const created = await createSession("user-123", {
      characterName: "Maya",
      language: "ENGLISH",
      intensity: 15, // should clamp to 10
    });

    expect(created.id).toMatch(/^sexgame_/);
    expect(created.userId).toBe("user-123");
    expect(created.characterName).toBe("Maya");
    expect(created.intensity).toBe(10);
    expect(created.phase).toBe("FOREPLAY");
    expect(created.arousal).toBe(5);

    const fetched = await getSession(created.id);
    expect(fetched).toBeDefined();
    expect(fetched?.id).toBe(created.id);
  });

  it("getSession returns undefined for unknown IDs", async () => {
    expect(await getSession("sexgame_nonexistent")).toBeUndefined();
  });

  it("processAction advances round and updates arousal/stamina for a valid choice", async () => {
    mockedGenerateText.mockResolvedValueOnce({
      content: "A warm, tense scene unfolds.",
      provider: "huggingface",
    });

    const session = await createSession("user-456", {
      characterName: "Alex",
    });

    const result = await processAction(session.id, 1);
    expect("error" in result).toBe(false);
    if (!("error" in result)) {
      expect(result.round).toBe(1);
      expect(result.description).toBe("A warm, tense scene unfolds.");
      expect(result.arousal).toBeGreaterThanOrEqual(session.arousal);
    }
  });

  it("processAction returns an error for missing session or invalid choice", async () => {
    expect(await processAction("missing", 1)).toEqual({
      error: "Session not found or expired",
    });

    const session = await createSession("user-789", {});
    expect(await processAction(session.id, 9999)).toEqual({
      error: "Invalid choice",
    });
  });
});
