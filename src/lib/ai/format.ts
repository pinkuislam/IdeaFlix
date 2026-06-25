import type { VideoPlan } from "@/lib/ai/schema";

/**
 * Plain-text / Markdown serializers for a generated video plan.
 *
 * Pure functions with no runtime dependencies so they can run on the client
 * (copy-to-clipboard, download) and the server alike. They do NOT touch the
 * generation engine — they only format an already-validated `VideoPlan`.
 */

/** URL/file-safe slug from an arbitrary title. */
export function slugify(input: string): string {
  return input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 60);
}

function joinLines(lines: (string | null | undefined)[]): string {
  return lines.filter((line) => line != null && line !== "").join("\n");
}

/** Per-section copy text (plain text, ready for the clipboard). */
export const buildSectionText = {
  overview(plan: VideoPlan): string {
    return joinLines([
      "Overview",
      "",
      `Concept: ${plan.concept}`,
      `Target audience: ${plan.target_audience}`,
      plan.audience_pain_point
        ? `Audience pain point: ${plan.audience_pain_point}`
        : null,
      `Hook: ${plan.hook}`,
      plan.call_to_action ? `CTA: ${plan.call_to_action}` : null,
    ]);
  },

  script(plan: VideoPlan): string {
    const scenes = plan.script.map((scene) =>
      joinLines([
        `Scene ${scene.scene_number} (${scene.duration})`,
        `Narration: ${scene.narration}`,
        scene.on_screen_text ? `On-screen: ${scene.on_screen_text}` : null,
      ]),
    );
    return joinLines(["Script", "", scenes.join("\n\n")]);
  },

  storyboard(plan: VideoPlan): string {
    const shots = plan.storyboard.map((shot) =>
      joinLines([
        `Scene ${shot.scene_number}`,
        `Shot: ${shot.shot_description}`,
        `Camera: ${shot.camera}`,
        `Composition: ${shot.composition}`,
        `Mood: ${shot.mood}`,
      ]),
    );
    return joinLines(["Storyboard", "", shots.join("\n\n")]);
  },

  image_prompts(plan: VideoPlan): string {
    const items = plan.image_prompts.map((item) =>
      joinLines([
        `Scene ${item.scene_number}`,
        `Prompt: ${item.prompt}`,
        `Negative: ${item.negative_prompt}`,
        `Aspect ratio: ${item.aspect_ratio}`,
      ]),
    );
    return joinLines(["Image prompts", "", items.join("\n\n")]);
  },

  audio_script(plan: VideoPlan): string {
    const audio = plan.audio_script;
    const voiceover = audio.voiceover.map((line) =>
      joinLines([
        `Scene ${line.scene_number} (${line.tone})`,
        line.text,
      ]),
    );
    return joinLines([
      "Audio script",
      "",
      `Narration language: ${audio.narration_language}`,
      `Background music: ${audio.background_music}`,
      audio.sound_effects.length
        ? `Sound effects: ${audio.sound_effects.join(", ")}`
        : null,
      "",
      "Voiceover:",
      voiceover.join("\n\n"),
    ]);
  },

  video_prompt(plan: VideoPlan): string {
    const items = plan.video_prompt.map((item) =>
      joinLines([
        `Scene ${item.scene_number}`,
        `Prompt: ${item.prompt}`,
        `Motion: ${item.motion}`,
        `Duration: ${item.duration}`,
      ]),
    );
    return joinLines(["Video prompts", "", items.join("\n\n")]);
  },

  captions(plan: VideoPlan): string {
    return joinLines([
      "Captions & SEO",
      "",
      `SEO title: ${plan.seo_title}`,
      `Description: ${plan.description}`,
      plan.call_to_action ? `CTA: ${plan.call_to_action}` : null,
      plan.captions.length ? "" : null,
      plan.captions.length ? "Captions:" : null,
      plan.captions.length ? plan.captions.join("\n") : null,
      plan.hashtags.length ? "" : null,
      plan.hashtags.length
        ? `Hashtags: ${plan.hashtags
            .map((tag) => (tag.startsWith("#") ? tag : `#${tag}`))
            .join(" ")}`
        : null,
    ]);
  },
};

/** Full plan as a Markdown document, suitable for copy or download. */
export function buildPlanMarkdown(title: string, plan: VideoPlan): string {
  const lines: string[] = [];

  lines.push(`# ${title}`, "");

  lines.push("## Overview", "");
  lines.push(`**Concept:** ${plan.concept}`, "");
  lines.push(`**Target audience:** ${plan.target_audience}`, "");
  if (plan.audience_pain_point) {
    lines.push(`**Audience pain point:** ${plan.audience_pain_point}`, "");
  }
  lines.push(`**Hook:** ${plan.hook}`, "");
  if (plan.call_to_action) {
    lines.push(`**CTA:** ${plan.call_to_action}`, "");
  }

  lines.push("## Script", "");
  for (const scene of plan.script) {
    lines.push(`### Scene ${scene.scene_number} — ${scene.duration}`);
    lines.push(scene.narration);
    if (scene.on_screen_text) lines.push(`*On-screen:* ${scene.on_screen_text}`);
    lines.push("");
  }

  lines.push("## Storyboard", "");
  lines.push("| Scene | Shot description | Camera | Composition | Mood |");
  lines.push("| --- | --- | --- | --- | --- |");
  for (const shot of plan.storyboard) {
    lines.push(
      `| ${shot.scene_number} | ${escapeCell(shot.shot_description)} | ${escapeCell(
        shot.camera,
      )} | ${escapeCell(shot.composition)} | ${escapeCell(shot.mood)} |`,
    );
  }
  lines.push("");

  lines.push("## Image prompts", "");
  for (const item of plan.image_prompts) {
    lines.push(`### Scene ${item.scene_number}`);
    lines.push(`**Prompt:** ${item.prompt}`);
    lines.push(`**Negative:** ${item.negative_prompt}`);
    lines.push(`**Aspect ratio:** ${item.aspect_ratio}`);
    lines.push("");
  }

  lines.push("## Audio script", "");
  lines.push(
    `**Narration language:** ${plan.audio_script.narration_language}`,
  );
  lines.push(`**Background music:** ${plan.audio_script.background_music}`);
  if (plan.audio_script.sound_effects.length) {
    lines.push(
      `**Sound effects:** ${plan.audio_script.sound_effects.join(", ")}`,
    );
  }
  lines.push("");
  for (const line of plan.audio_script.voiceover) {
    lines.push(`- **Scene ${line.scene_number}** (${line.tone}): ${line.text}`);
  }
  lines.push("");

  lines.push("## Video prompts", "");
  for (const item of plan.video_prompt) {
    lines.push(`### Scene ${item.scene_number}`);
    lines.push(`**Prompt:** ${item.prompt}`);
    lines.push(`**Motion:** ${item.motion}`);
    lines.push(`**Duration:** ${item.duration}`);
    lines.push("");
  }

  lines.push("## Captions & SEO", "");
  lines.push(`**SEO title:** ${plan.seo_title}`, "");
  lines.push(`**Description:** ${plan.description}`, "");
  if (plan.captions.length) {
    lines.push("**Captions:**");
    for (const caption of plan.captions) lines.push(`- ${caption}`);
    lines.push("");
  }
  if (plan.hashtags.length) {
    lines.push(
      `**Hashtags:** ${plan.hashtags
        .map((tag) => (tag.startsWith("#") ? tag : `#${tag}`))
        .join(" ")}`,
    );
    lines.push("");
  }
  if (plan.call_to_action) {
    lines.push(`**CTA:** ${plan.call_to_action}`, "");
  }

  return lines.join("\n").trimEnd() + "\n";
}

/** Escapes pipe/newline characters so a value is safe inside a Markdown cell. */
function escapeCell(value: string): string {
  return value.replace(/\|/g, "\\|").replace(/\n+/g, " ");
}
