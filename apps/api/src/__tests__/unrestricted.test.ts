import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import express from "express";
import type { Server } from "http";

vi.mock("../utils/ai-provider", () => ({
  generateText: vi.fn(),
  generateImage: vi.fn(),
  generateVideo: vi.fn(),
  getBanglaChotiSystemPrompt: vi.fn(() => "mock-bangla-system-prompt"),
}));

import {
  generateText,
  generateImage,
  generateVideo,
} from "../utils/ai-provider";
import unrestrictedRouter from "../routes/unrestricted";

const mockedGenerateText = vi.mocked(generateText);
const mockedGenerateImage = vi.mocked(generateImage);
const mockedGenerateVideo = vi.mocked(generateVideo);

function createTestServer() {
  const app = express();
  app.use(express.json());
  app.use("/api/unrestricted", unrestrictedRouter);
  return app.listen(0);
}

async function postJson(server: Server, path: string, body: unknown) {
  const addr = server.address();
  if (!addr || typeof addr === "string") {
    throw new Error("Server not bound to TCP port");
  }
  const res = await fetch(`http://127.0.0.1:${addr.port}${path}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  return { status: res.status, json: await res.json() };
}

describe("unrestricted routes", () => {
  let server: Server;

  beforeEach(() => {
    vi.clearAllMocks();
    server = createTestServer();
  });

  afterEach(
    () =>
      new Promise<void>((resolve, reject) => {
        server.close((err) => (err ? reject(err) : resolve()));
      }),
  );

  it("POST /api/unrestricted/generate returns 400 for invalid body", async () => {
    const res = await postJson(server, "/api/unrestricted/generate", {
      prompt: "",
      contentType: "image",
    });
    expect(res.status).toBe(400);
  });

  it("POST /api/unrestricted/generate/image-with-face calls generateImage instead of returning placeholder", async () => {
    mockedGenerateImage.mockResolvedValueOnce({
      imageBase64: "data:image/jpeg;base64,abc123",
      provider: "huggingface",
    });

    const res = await postJson(
      server,
      "/api/unrestricted/generate/image-with-face",
      {
        prompt: "A portrait of a hiker on a mountain trail",
        contentType: "image",
        faceImageUrl: "https://example.com/face.jpg",
      },
    );

    expect(res.status).toBe(200);
    expect(mockedGenerateImage).toHaveBeenCalledOnce();
    expect(res.json.success).toBe(true);
    expect(res.json.imageUrl).toBe("data:image/jpeg;base64,abc123");
    expect(res.json.provider).toBe("huggingface");
    expect(res.json.faceImageUrlProvided).toBe(true);
    expect(res.json.facePreservationApplied).toBe(false);
    expect(res.json.note).toBeTruthy();
  });

  it("POST /api/unrestricted/generate/image-with-face returns 503 when no image provider is available", async () => {
    mockedGenerateImage.mockRejectedValueOnce(
      new Error("No image provider available. Set HUGGINGFACE_API_KEY."),
    );

    const res = await postJson(
      server,
      "/api/unrestricted/generate/image-with-face",
      {
        prompt: "A sunset over the ocean",
        contentType: "image",
      },
    );

    expect(res.status).toBe(503);
    expect(res.json.success).toBe(false);
    expect(res.json.error).toMatch(/No image provider available/i);
  });

  it("POST /api/unrestricted/generate/video-with-face calls generateVideo and returns videoUrl", async () => {
    mockedGenerateVideo.mockResolvedValueOnce({
      videoUrl: "data:video/mp4;base64,vid123",
      provider: "COGVIDEOX",
    });

    const res = await postJson(
      server,
      "/api/unrestricted/generate/video-with-face",
      {
        prompt: "Waves crashing on a quiet beach",
        contentType: "video",
        faceImageUrl: "https://example.com/ref.jpg",
      },
    );

    expect(res.status).toBe(200);
    expect(mockedGenerateVideo).toHaveBeenCalledWith({
      imageUrl: "https://example.com/ref.jpg",
      prompt: "Waves crashing on a quiet beach",
      provider: "COGVIDEOX",
    });
    expect(res.json.success).toBe(true);
    expect(res.json.videoUrl).toBe("data:video/mp4;base64,vid123");
    expect(res.json.facePreservationApplied).toBe(false);
  });

  it("POST /api/unrestricted/generate/video-with-face returns 503 when provider returns empty videoUrl", async () => {
    mockedGenerateVideo.mockResolvedValueOnce({
      videoUrl: "",
      provider: "COGVIDEOX",
    });

    const res = await postJson(
      server,
      "/api/unrestricted/generate/video-with-face",
      {
        prompt: "City skyline at dusk",
        contentType: "video",
      },
    );

    expect(res.status).toBe(503);
    expect(res.json.success).toBe(false);
    expect(res.json.error).toMatch(/No video provider available/i);
  });

  it("POST /api/unrestricted/generate routes video contentType through generateVideo", async () => {
    mockedGenerateVideo.mockResolvedValueOnce({
      videoUrl: "https://cdn.example.com/out.mp4",
      provider: "COGVIDEOX",
    });

    const res = await postJson(server, "/api/unrestricted/generate", {
      prompt: "Clouds moving over a forest",
      contentType: "video",
    });

    expect(res.status).toBe(200);
    expect(res.json.videoUrl).toBe("https://cdn.example.com/out.mp4");
    expect(res.json.provider).toBe("COGVIDEOX");
  });

  it("POST /api/unrestricted/generate routes text contentType through generateText", async () => {
    mockedGenerateText.mockResolvedValueOnce({
      content: "Once upon a time in a quiet valley.",
      provider: "huggingface",
    });

    const res = await postJson(server, "/api/unrestricted/generate", {
      prompt: "Write a short opening sentence about a valley",
      contentType: "text",
    });

    expect(res.status).toBe(200);
    expect(res.json.content).toBe("Once upon a time in a quiet valley.");
  });
});
