import { describe, expect, it } from "vitest";

import {
  FULL_VIDEO_PLAN_SYSTEM_INSTRUCTION,
  buildFullVideoPlanPrompt,
} from "@/lib/prompts/full-video-plan";

describe("buildFullVideoPlanPrompt", () => {
  const brief = {
    title: "Morning focus ritual",
    topic: "A 30-second tip to start the day with one priority",
    platform: "tiktok",
    duration: "30s",
    language: "Bangla",
    tone: "Warm",
    audience: "Young professionals in Dhaka",
    style: "Clean, mobile-native",
  };

  it("includes all 12 deliverable mappings", () => {
    const prompt = buildFullVideoPlanPrompt(brief);

    expect(prompt).toContain("audience_pain_point");
    expect(prompt).toContain("call_to_action");
    expect(prompt).toContain("1. Video concept → concept");
    expect(prompt).toContain("12. CTA → call_to_action");
  });

  it("includes platform duration and scene timing rules", () => {
    const prompt = buildFullVideoPlanPrompt(brief);

    expect(prompt).toContain("TARGET DURATION");
    expect(prompt).toContain("Scene timing rules");
    expect(prompt).toContain("TikTok");
  });

  it("includes Bangla language instructions for Bangla briefs", () => {
    const prompt = buildFullVideoPlanPrompt(brief);

    expect(prompt).toContain("Bangla");
    expect(prompt).toContain("JSON key");
  });

  it("requests JSON-only output without markdown fences", () => {
    const prompt = buildFullVideoPlanPrompt(brief);

    expect(prompt).toContain("Return ONLY a single JSON object");
    expect(prompt).toContain('"concept"');
    expect(prompt).toContain("QUALITY CHECKLIST");
  });
});

describe("FULL_VIDEO_PLAN_SYSTEM_INSTRUCTION", () => {
  it("instructs the model to return JSON only", () => {
    expect(FULL_VIDEO_PLAN_SYSTEM_INSTRUCTION).toContain(
      "Return ONLY a single JSON object",
    );
    expect(FULL_VIDEO_PLAN_SYSTEM_INSTRUCTION).toContain("No markdown fences");
  });

  it("requires consistent scene numbering across sections", () => {
    expect(FULL_VIDEO_PLAN_SYSTEM_INSTRUCTION).toContain("scene_number");
    expect(FULL_VIDEO_PLAN_SYSTEM_INSTRUCTION).toContain("audio_script.voiceover");
  });
});
