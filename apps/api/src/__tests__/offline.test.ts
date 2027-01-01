import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import express from "express";
import type { Server } from "http";

vi.mock("../utils/ai-provider", () => ({
  generateText: vi.fn(),
  generateImage: vi.fn(),
  generateVideo: vi.fn(),
}));

import {
  generateText,
  generateImage,
  generateVideo,
} from "../utils/ai-provider";
import offlineRouter from "../routes/offline";

const mockedGenerateText = vi.mocked(generateText);
const mockedGenerateImage = vi.mocked(generateImage);
const mockedGenerateVideo = vi.mocked(generateVideo);

function createTestServer() {
  const app = express();
  app.use(express.json());
  app.use("/api/offline", offlineRouter);
  return app.listen(0);
}

async function requestJson(
  server: Server,
  method: "GET" | "POST",
  path: string,
  body?: unknown,
) {
  const addr = server.address();
  if (!addr || typeof addr === "string") {
    throw new Error("Server not bound to TCP port");
  }
  const res = await fetch(`http://127.0.0.1:${addr.port}${path}`, {
    method,
    headers: body ? { "Content-Type": "application/json" } : undefined,
    body: body ? JSON.stringify(body) : undefined,
  });
  return { status: res.status, json: await res.json() };
}

describe("offline routes", () => {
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

  it("GET /api/offline/models lists available offline models", async () => {
    const res = await requestJson(server, "GET", "/api/offline/models");
    expect(res.status).toBe(200);
    expect(Array.isArray(res.json.models)).toBe(true);
    expect(res.json.models.length).toBeGreaterThan(0);
  });

  it("GET /api/offline/models/compatible filters models by device RAM", async () => {
    const res = await requestJson(
      server,
      "GET",
      "/api/offline/models/compatible?ram=3072",
    );
    expect(res.status).toBe(200);
    const ids = res.json.compatible.map((m: { id: string }) => m.id);
    expect(ids).toContain("phi-2-q4");
    expect(ids).toContain("stable-diffusion-mobile");
    expect(ids).not.toContain("llama-2-7b-q4");
  });

  it("POST /api/offline/generate rejects unknown model IDs", async () => {
    const res = await requestJson(server, "POST", "/api/offline/generate", {
      prompt: "Hello world",
      modelId: "non-existent",
      contentType: "text",
    });
    expect(res.status).toBe(400);
    expect(res.json.error).toBe("Invalid model ID");
  });

  it("POST /api/offline/generate rejects mismatched model type and contentType", async () => {
    const res = await requestJson(server, "POST", "/api/offline/generate", {
      prompt: "A mountain lake",
      modelId: "phi-2-q4",
      contentType: "image",
    });
    expect(res.status).toBe(400);
    expect(res.json.error).toMatch(/supports 'text'/i);
  });

  it("POST /api/offline/generate executes text generation via provider", async () => {
    mockedGenerateText.mockResolvedValueOnce({
      content: "Generated paragraph about a peaceful garden.",
      provider: "huggingface",
    });

    const res = await requestJson(server, "POST", "/api/offline/generate", {
      prompt: "Describe a peaceful garden",
      modelId: "phi-2-q4",
      contentType: "text",
      maxTokens: 200,
      temperature: 0.7,
    });

    expect(res.status).toBe(200);
    expect(mockedGenerateText).toHaveBeenCalledWith({
      prompt: "Describe a peaceful garden",
      maxTokens: 200,
      temperature: 0.7,
    });
    expect(res.json.success).toBe(true);
    expect(res.json.content).toBe(
      "Generated paragraph about a peaceful garden.",
    );
    expect(res.json.provider).toBe("huggingface");
  });

  it("POST /api/offline/generate executes image generation via provider", async () => {
    mockedGenerateImage.mockResolvedValueOnce({
      imageBase64: "data:image/jpeg;base64,imgdata",
      provider: "colab",
    });

    const res = await requestJson(server, "POST", "/api/offline/generate", {
      prompt: "A quiet mountain lake at sunrise",
      modelId: "stable-diffusion-mobile",
      contentType: "image",
    });

    expect(res.status).toBe(200);
    expect(mockedGenerateImage).toHaveBeenCalledWith({
      prompt: "A quiet mountain lake at sunrise",
    });
    expect(res.json.imageUrl).toBe("data:image/jpeg;base64,imgdata");
    expect(res.json.provider).toBe("colab");
  });

  it("POST /api/offline/generate returns 503 when image provider is unavailable", async () => {
    mockedGenerateImage.mockRejectedValueOnce(
      new Error("No image provider available. Set HUGGINGFACE_API_KEY."),
    );

    const res = await requestJson(server, "POST", "/api/offline/generate", {
      prompt: "A lighthouse in fog",
      modelId: "stable-diffusion-mobile",
      contentType: "image",
    });

    expect(res.status).toBe(503);
    expect(res.json.success).toBe(false);
    expect(mockedGenerateVideo).not.toHaveBeenCalled();
  });

  it("GET /api/offline/models includes the offline video model cogvideox-5b-q4", async () => {
    const res = await requestJson(server, "GET", "/api/offline/models");
    expect(res.status).toBe(200);
    const videoModel = res.json.models.find(
      (m: { id: string; type: string }) => m.id === "cogvideox-5b-q4",
    );
    expect(videoModel).toBeDefined();
    expect(videoModel.type).toBe("video");
    expect(videoModel.ramRequired).toBe("8GB");
  });

  it("GET /api/offline/models/compatible excludes cogvideox-5b-q4 below 8GB RAM and includes it at 8GB+", async () => {
    const lowRam = await requestJson(
      server,
      "GET",
      "/api/offline/models/compatible?ram=4096",
    );
    expect(lowRam.status).toBe(200);
    expect(
      lowRam.json.compatible.map((m: { id: string }) => m.id),
    ).not.toContain("cogvideox-5b-q4");

    const highRam = await requestJson(
      server,
      "GET",
      "/api/offline/models/compatible?ram=8192",
    );
    expect(highRam.status).toBe(200);
    expect(highRam.json.compatible.map((m: { id: string }) => m.id)).toContain(
      "cogvideox-5b-q4",
    );
  });

  it("POST /api/offline/generate executes video generation via provider", async () => {
    mockedGenerateVideo.mockResolvedValueOnce({
      videoUrl: "https://example.com/clip.mp4",
      provider: "cogvideox",
    });

    const res = await requestJson(server, "POST", "/api/offline/generate", {
      prompt: "Waves rolling onto a rocky shore at dusk",
      modelId: "cogvideox-5b-q4",
      contentType: "video",
    });

    expect(res.status).toBe(200);
    expect(mockedGenerateVideo).toHaveBeenCalledWith({
      imageUrl: "",
      prompt: "Waves rolling onto a rocky shore at dusk",
      provider: "COGVIDEOX",
    });
    expect(res.json.success).toBe(true);
    expect(res.json.videoUrl).toBe("https://example.com/clip.mp4");
    expect(res.json.provider).toBe("cogvideox");
  });

  it("POST /api/offline/generate returns 503 when video provider returns no URL", async () => {
    mockedGenerateVideo.mockResolvedValueOnce({
      videoUrl: "",
      provider: "cogvideox",
    });

    const res = await requestJson(server, "POST", "/api/offline/generate", {
      prompt: "A campfire under stars",
      modelId: "cogvideox-5b-q4",
      contentType: "video",
    });

    expect(res.status).toBe(503);
    expect(res.json.success).toBe(false);
    expect(res.json.error).toMatch(/no video provider available/i);
  });
});
