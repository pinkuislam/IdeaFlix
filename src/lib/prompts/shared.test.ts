import { describe, expect, it } from "vitest";

import {
  durationGuidance,
  languageDirective,
  platformGuidance,
  resolveLanguageMode,
  sceneTimingRules,
} from "@/lib/prompts/shared";

describe("resolveLanguageMode", () => {
  it("detects Bangla-only briefs", () => {
    expect(resolveLanguageMode("Bangla")).toBe("bn");
    expect(resolveLanguageMode("বাংলা")).toBe("bn");
  });

  it("detects bilingual briefs", () => {
    expect(resolveLanguageMode("Bangla + English")).toBe("bilingual");
  });

  it("defaults to English", () => {
    expect(resolveLanguageMode(undefined)).toBe("en");
    expect(resolveLanguageMode("French")).toBe("en");
  });
});

describe("durationGuidance", () => {
  it("includes TikTok short-form limits", () => {
    const guidance = durationGuidance("tiktok", "30s");
    expect(guidance).toContain("30s");
    expect(guidance.toLowerCase()).toContain("tiktok");
    expect(guidance).toContain("60");
  });

  it("includes YouTube long-form guidance", () => {
    const guidance = durationGuidance("youtube", "8 minutes");
    expect(guidance).toContain("8 minutes");
    expect(guidance.toLowerCase()).toContain("long-form");
  });
});

describe("sceneTimingRules", () => {
  it("requires a 0:00–0:03 hook for short-form platforms", () => {
    const rules = sceneTimingRules("instagram_reels", "45s");
    expect(rules).toContain("0:00–0:03");
    expect(rules).toContain("4–8 scenes");
  });

  it("allows more scenes for long-form platforms", () => {
    const rules = sceneTimingRules("youtube", "10 minutes");
    expect(rules).toContain("6–15 scenes");
  });
});

describe("languageDirective", () => {
  it("requires Bangla viewer-facing copy", () => {
    const directive = languageDirective("bn");
    expect(directive).toContain("Bangla");
    expect(directive).toContain("JSON key");
  });
});

describe("platformGuidance", () => {
  it("recognizes common platform aliases", () => {
    expect(platformGuidance("YouTube Shorts")).toContain("Shorts");
    expect(platformGuidance("instagram_reels")).toContain("Reels");
  });
});
