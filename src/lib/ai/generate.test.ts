import { beforeEach, describe, expect, it, vi } from "vitest";

import { makeVideoPlan } from "@/lib/ai/__fixtures__/video-plan";
import { createSupabaseMock } from "@/lib/ai/__tests__/helpers/mock-supabase";

vi.mock("server-only", () => ({}));

const { getUser, createClient, checkMonthlyQuota, generateVideoPlanWithGemini } =
  vi.hoisted(() => ({
    getUser: vi.fn(),
    createClient: vi.fn(),
    checkMonthlyQuota: vi.fn(),
    generateVideoPlanWithGemini: vi.fn(),
  }));

vi.mock("@/lib/auth/dal", () => ({ getUser }));
vi.mock("@/lib/supabase/server", () => ({ createClient }));
vi.mock("@/lib/billing/quota", () => ({ checkMonthlyQuota }));
vi.mock("@/lib/ai/gemini", () => ({ generateVideoPlanWithGemini }));

import { generateProjectPlan } from "@/lib/ai/generate";

const USER = { id: "user-123", email: "test@example.com" };
const PROJECT_ID = "project-456";

const BASE_PROJECT = {
  id: PROJECT_ID,
  user_id: USER.id,
  title: "Focus app launch",
  topic: "How one focus block saves your morning",
  idea: null,
  video_type: "short",
  platform: "tiktok",
  duration: "30s",
  language: "English",
  tone: "Direct",
  audience: "Professionals",
  style: "Cinematic",
  special_instructions: null,
};

function setupHappyPathMocks(plan = makeVideoPlan()) {
  const supabase = createSupabaseMock({
    projects: { data: BASE_PROJECT, error: null },
    generations: {
      selectLatest: { data: null, error: null },
      insert: { data: { id: "generation-789" }, error: null },
      update: { data: null, error: null },
    },
  });

  getUser.mockResolvedValue(USER);
  createClient.mockResolvedValue(supabase);
  checkMonthlyQuota.mockResolvedValue({ ok: true, usage: null });
  generateVideoPlanWithGemini.mockResolvedValue({
    ok: true,
    data: plan,
    model: "gemini-2.5-flash",
    tokensUsed: 900,
  });

  return { supabase, plan };
}

describe("generateProjectPlan", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("returns 401 when the user is not signed in", async () => {
    getUser.mockResolvedValue(null);

    const result = await generateProjectPlan(PROJECT_ID);

    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.status).toBe(401);
      expect(result.error).toBe("You must be signed in.");
    }
    expect(createClient).not.toHaveBeenCalled();
  });

  it("returns 404 when the project is missing or not owned by the user", async () => {
    getUser.mockResolvedValue(USER);
    createClient.mockResolvedValue(
      createSupabaseMock({
        projects: { data: null, error: null },
      }),
    );

    const result = await generateProjectPlan(PROJECT_ID);

    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.status).toBe(404);
      expect(result.error).toContain("do not have access");
    }
  });

  it("scopes the project lookup to the signed-in user", async () => {
    const { supabase } = setupHappyPathMocks();

    await generateProjectPlan(PROJECT_ID);

    expect(supabase.from).toHaveBeenCalledWith("projects");
    expect(supabase.builder.eq).toHaveBeenCalledWith("id", PROJECT_ID);
    expect(supabase.builder.eq).toHaveBeenCalledWith("user_id", USER.id);
  });

  it("returns 429 when the monthly quota is exceeded", async () => {
    getUser.mockResolvedValue(USER);
    createClient.mockResolvedValue(
      createSupabaseMock({
        projects: { data: BASE_PROJECT, error: null },
      }),
    );
    checkMonthlyQuota.mockResolvedValue({
      ok: false,
      error: "Monthly generation limit reached.",
      quotaExceeded: true,
    });

    const result = await generateProjectPlan(PROJECT_ID);

    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.status).toBe(429);
      expect(result.quotaExceeded).toBe(true);
    }
    expect(generateVideoPlanWithGemini).not.toHaveBeenCalled();
  });

  it("returns 400 when the project has no topic or idea", async () => {
    getUser.mockResolvedValue(USER);
    createClient.mockResolvedValue(
      createSupabaseMock({
        projects: {
          data: { ...BASE_PROJECT, topic: null, idea: null },
          error: null,
        },
      }),
    );
    checkMonthlyQuota.mockResolvedValue({ ok: true, usage: null });

    const result = await generateProjectPlan(PROJECT_ID);

    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.status).toBe(400);
      expect(result.error).toContain("topic or idea");
    }
  });

  it("completes a happy-path generation with mocked Gemini output", async () => {
    const { plan } = setupHappyPathMocks();

    const result = await generateProjectPlan(PROJECT_ID);

    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.version).toBe(1);
      expect(result.generationId).toBe("generation-789");
      expect(result.output.concept).toBe(plan.concept);
    }

    expect(generateVideoPlanWithGemini).toHaveBeenCalledOnce();
    const call = generateVideoPlanWithGemini.mock.calls[0][0];
    expect(call.systemInstruction).toContain("VisionScript AI");
    expect(call.userPrompt).toContain("DELIVERABLES");
    expect(call.userPrompt).toContain(BASE_PROJECT.topic);
  });

  it("marks the generation failed and returns a friendly error when Gemini fails", async () => {
    setupHappyPathMocks();
    generateVideoPlanWithGemini.mockResolvedValueOnce({
      ok: false,
      code: "validation",
      error: "Gemini output did not match schema internally",
    });

    const result = await generateProjectPlan(PROJECT_ID);

    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.status).toBe(502);
      expect(result.error).toBe(
        "The AI response could not be processed. Please try generating again.",
      );
      expect(result.error).not.toContain("Gemini");
    }
  });

  it("increments the generation version on regeneration", async () => {
    setupHappyPathMocks();
    createClient.mockResolvedValue(
      createSupabaseMock({
        projects: { data: BASE_PROJECT, error: null },
        generations: {
          selectLatest: { data: { version: 2 }, error: null },
          insert: { data: { id: "generation-v3" }, error: null },
          update: { data: null, error: null },
        },
      }),
    );

    const result = await generateProjectPlan(PROJECT_ID);

    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.version).toBe(3);
    }
  });
});
