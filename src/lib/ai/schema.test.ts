import { describe, expect, it } from "vitest";

import { makeVideoPlan } from "@/lib/ai/__fixtures__/video-plan";
import { generateInputSchema, videoPlanSchema } from "@/lib/ai/schema";

describe("videoPlanSchema", () => {
  it("accepts a complete valid plan", () => {
    const result = videoPlanSchema.safeParse(makeVideoPlan());
    expect(result.success).toBe(true);
  });

  it("defaults optional legacy fields when missing", () => {
    const { audience_pain_point, call_to_action, ...rest } = makeVideoPlan();
    void audience_pain_point;
    void call_to_action;

    const result = videoPlanSchema.safeParse(rest);
    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.audience_pain_point).toBe("");
      expect(result.data.call_to_action).toBe("");
    }
  });

  it("rejects plans missing required scene arrays", () => {
    const plan = makeVideoPlan();
    const invalid = { ...plan, script: [{ scene_number: "1" }] };

    const result = videoPlanSchema.safeParse(invalid);
    expect(result.success).toBe(false);
  });

  it("rejects plans with invalid scene_number types", () => {
    const plan = makeVideoPlan({
      script: [
        {
          scene_number: 1.5,
          duration: "0:00–0:03",
          narration: "Hello",
          on_screen_text: "",
        },
      ],
    });

    const result = videoPlanSchema.safeParse(plan);
    expect(result.success).toBe(false);
  });
});

describe("generateInputSchema", () => {
  it("accepts an empty override object", () => {
    const result = generateInputSchema.safeParse({});
    expect(result.success).toBe(true);
  });

  it("accepts partial brief overrides", () => {
    const result = generateInputSchema.safeParse({
      title: "Launch teaser",
      platform: "tiktok",
      regenerate: true,
    });
    expect(result.success).toBe(true);
  });

  it("rejects empty title strings", () => {
    const result = generateInputSchema.safeParse({ title: "   " });
    expect(result.success).toBe(false);
  });

  it("rejects non-boolean regenerate flag", () => {
    const result = generateInputSchema.safeParse({ regenerate: "yes" });
    expect(result.success).toBe(false);
  });
});
