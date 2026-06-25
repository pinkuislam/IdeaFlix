import { beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));

const { revalidatePath, generateProjectPlan } = vi.hoisted(() => ({
  revalidatePath: vi.fn(),
  generateProjectPlan: vi.fn(),
}));

vi.mock("next/cache", () => ({ revalidatePath }));
vi.mock("@/lib/ai/generate", () => ({ generateProjectPlan }));

import { generateVideoPlanAction } from "@/lib/ai/actions";

describe("generateVideoPlanAction", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("rejects invalid override payloads before calling the generator", async () => {
    const result = await generateVideoPlanAction("project-1", {
      title: "",
    } as never);

    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.status).toBe(400);
      expect(result.error).toBe("Invalid generation input.");
    }
    expect(generateProjectPlan).not.toHaveBeenCalled();
  });

  it("delegates valid requests to generateProjectPlan", async () => {
    generateProjectPlan.mockResolvedValueOnce({
      ok: true,
      generationId: "gen-1",
      version: 1,
      output: { concept: "Test" },
    });

    const result = await generateVideoPlanAction("project-1", {
      platform: "tiktok",
    });

    expect(generateProjectPlan).toHaveBeenCalledWith("project-1", {
      platform: "tiktok",
    });
    expect(result.ok).toBe(true);
    expect(revalidatePath).toHaveBeenCalledWith("/dashboard/projects/project-1");
  });

  it("does not revalidate when generation fails", async () => {
    generateProjectPlan.mockResolvedValueOnce({
      ok: false,
      status: 502,
      error: "The AI response could not be processed. Please try generating again.",
    });

    await generateVideoPlanAction("project-1");

    expect(revalidatePath).not.toHaveBeenCalled();
  });
});
