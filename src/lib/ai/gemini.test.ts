import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { makeVideoPlan } from "@/lib/ai/__fixtures__/video-plan";

vi.mock("server-only", () => ({}));

import { generateVideoPlanWithGemini } from "@/lib/ai/gemini";

function geminiSuccessBody(plan: unknown) {
  return {
    candidates: [
      {
        content: {
          parts: [{ text: JSON.stringify(plan) }],
        },
        finishReason: "STOP",
      },
    ],
    usageMetadata: { totalTokenCount: 512 },
  };
}

describe("generateVideoPlanWithGemini", () => {
  const fetchMock = vi.fn();

  beforeEach(() => {
    vi.stubGlobal("fetch", fetchMock);
    process.env.GEMINI_API_KEY = "test-key";
    delete process.env.GEMINI_MODEL;
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  it("returns config error when GEMINI_API_KEY is missing", async () => {
    delete process.env.GEMINI_API_KEY;

    const result = await generateVideoPlanWithGemini({
      systemInstruction: "system",
      userPrompt: "user",
    });

    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.code).toBe("config");
    }
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("returns parsed plan on a successful mocked response", async () => {
    const plan = makeVideoPlan();
    fetchMock.mockResolvedValueOnce({
      ok: true,
      json: async () => geminiSuccessBody(plan),
    });

    const result = await generateVideoPlanWithGemini({
      systemInstruction: "You are a director.",
      userPrompt: "Plan a TikTok video.",
    });

    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.data.concept).toBe(plan.concept);
      expect(result.model).toBe("gemini-2.5-flash");
      expect(result.tokensUsed).toBe(512);
    }

    expect(fetchMock).toHaveBeenCalledOnce();
    const [, init] = fetchMock.mock.calls[0] as [string, RequestInit];
    expect(init.method).toBe("POST");
    expect((init.headers as Record<string, string>)["x-goog-api-key"]).toBe(
      "test-key",
    );
  });

  it("returns parse error when model output is not JSON", async () => {
    fetchMock.mockResolvedValueOnce({
      ok: true,
      json: async () => ({
        candidates: [{ content: { parts: [{ text: "not-json" }] } }],
      }),
    });

    const result = await generateVideoPlanWithGemini({
      systemInstruction: "system",
      userPrompt: "user",
    });

    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.code).toBe("parse");
      expect(result.error).toContain("try generating again");
    }
  });

  it("returns validation error when JSON misses required fields", async () => {
    fetchMock.mockResolvedValueOnce({
      ok: true,
      json: async () =>
        geminiSuccessBody({
          concept: "Only a concept",
        }),
    });

    const result = await generateVideoPlanWithGemini({
      systemInstruction: "system",
      userPrompt: "user",
    });

    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.code).toBe("validation");
    }
  });

  it("returns empty error when the model returns no text", async () => {
    fetchMock.mockResolvedValueOnce({
      ok: true,
      json: async () => ({
        candidates: [{ finishReason: "SAFETY" }],
        promptFeedback: { blockReason: "SAFETY" },
      }),
    });

    const result = await generateVideoPlanWithGemini({
      systemInstruction: "system",
      userPrompt: "user",
    });

    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.code).toBe("empty");
    }
  });

  it("returns request error on non-2xx HTTP responses", async () => {
    fetchMock.mockResolvedValueOnce({
      ok: false,
      status: 503,
      statusText: "Service Unavailable",
      text: async () => JSON.stringify({ error: { message: "overloaded" } }),
    });

    const result = await generateVideoPlanWithGemini({
      systemInstruction: "system",
      userPrompt: "user",
    });

    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.code).toBe("request");
    }
  });
});
