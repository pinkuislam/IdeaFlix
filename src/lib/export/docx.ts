import "server-only";

import {
  BorderStyle,
  Document,
  HeadingLevel,
  Packer,
  Paragraph,
  TextRun,
} from "docx";

import type { VideoPlan } from "@/lib/ai/schema";
import { formatGeneratedDate, normalizeHashtag } from "@/lib/export/shared";

/**
 * Renders a generated video plan to a Word-compatible `.docx` Buffer using the
 * `docx` package. Pure JS, no native dependencies, and the output opens cleanly
 * in Word, Google Docs and Pages. Contains no internal identifiers — only the
 * title, generated date and plan content.
 */

const ACCENT = "4F46E5";
const MUTED = "6B7280";

export async function buildPlanDocx(
  title: string,
  plan: VideoPlan,
  generatedAt: string,
): Promise<Buffer> {
  const children: Paragraph[] = [];

  // --- Title block ----------------------------------------------------------
  children.push(
    new Paragraph({
      heading: HeadingLevel.TITLE,
      children: [new TextRun({ text: title, bold: true })],
    }),
  );
  children.push(
    new Paragraph({
      children: [
        new TextRun({
          text: "VisionScript AI — Video production plan",
          color: MUTED,
        }),
      ],
    }),
  );
  children.push(
    new Paragraph({
      spacing: { after: 240 },
      children: [
        new TextRun({
          text: `Generated: ${formatGeneratedDate(generatedAt)}`,
          color: MUTED,
        }),
      ],
    }),
  );

  // --- Overview -------------------------------------------------------------
  children.push(sectionHeading("Overview"));
  children.push(...labeledBlock("Concept", plan.concept));
  children.push(...labeledBlock("Target audience", plan.target_audience));
  if (plan.audience_pain_point) {
    children.push(...labeledBlock("Audience pain point", plan.audience_pain_point));
  }
  children.push(...labeledBlock("Hook", plan.hook));

  // --- Script ---------------------------------------------------------------
  children.push(sectionHeading("Script"));
  if (plan.script.length) {
    for (const scene of plan.script) {
      children.push(sceneHeading(`Scene ${scene.scene_number}`, scene.duration));
      children.push(bodyText(scene.narration));
      if (scene.on_screen_text) {
        children.push(keyValue("On-screen", scene.on_screen_text));
      }
      children.push(spacer());
    }
  } else {
    children.push(emptyNote("No script scenes."));
  }

  // --- Storyboard -----------------------------------------------------------
  children.push(sectionHeading("Storyboard"));
  if (plan.storyboard.length) {
    for (const shot of plan.storyboard) {
      children.push(sceneHeading(`Scene ${shot.scene_number}`));
      children.push(bodyText(shot.shot_description));
      children.push(keyValue("Camera", shot.camera));
      children.push(keyValue("Composition", shot.composition));
      children.push(keyValue("Mood", shot.mood));
      children.push(spacer());
    }
  } else {
    children.push(emptyNote("No storyboard shots."));
  }

  // --- Image prompts --------------------------------------------------------
  children.push(sectionHeading("Image prompts"));
  if (plan.image_prompts.length) {
    for (const item of plan.image_prompts) {
      children.push(sceneHeading(`Scene ${item.scene_number}`));
      children.push(bodyText(item.prompt));
      children.push(keyValue("Negative", item.negative_prompt));
      children.push(keyValue("Aspect ratio", item.aspect_ratio));
      children.push(spacer());
    }
  } else {
    children.push(emptyNote("No image prompts."));
  }

  // --- Audio script ---------------------------------------------------------
  children.push(sectionHeading("Audio script"));
  children.push(
    keyValue("Narration language", plan.audio_script.narration_language),
  );
  children.push(keyValue("Background music", plan.audio_script.background_music));
  if (plan.audio_script.sound_effects.length) {
    children.push(
      keyValue("Sound effects", plan.audio_script.sound_effects.join(", ")),
    );
  }
  children.push(spacer());
  for (const line of plan.audio_script.voiceover) {
    children.push(sceneHeading(`Scene ${line.scene_number}`, line.tone));
    children.push(bodyText(line.text));
    children.push(spacer());
  }

  // --- Video prompts --------------------------------------------------------
  children.push(sectionHeading("Video prompts"));
  if (plan.video_prompt.length) {
    for (const item of plan.video_prompt) {
      children.push(sceneHeading(`Scene ${item.scene_number}`));
      children.push(bodyText(item.prompt));
      children.push(keyValue("Motion", item.motion));
      children.push(keyValue("Duration", item.duration));
      children.push(spacer());
    }
  } else {
    children.push(emptyNote("No video prompts."));
  }

  // --- Captions & SEO -------------------------------------------------------
  children.push(sectionHeading("Captions & SEO"));
  children.push(...labeledBlock("SEO title", plan.seo_title));
  children.push(...labeledBlock("Description", plan.description));
  if (plan.captions.length) {
    children.push(
      new Paragraph({
        children: [new TextRun({ text: "Captions", bold: true })],
      }),
    );
    for (const caption of plan.captions) {
      children.push(
        new Paragraph({ text: caption, bullet: { level: 0 } }),
      );
    }
    children.push(spacer());
  }
  if (plan.hashtags.length) {
    const tags = plan.hashtags.map(normalizeHashtag).filter(Boolean).join("  ");
    children.push(keyValue("Hashtags", tags));
  }
  if (plan.call_to_action) {
    children.push(...labeledBlock("Call to action", plan.call_to_action));
  }

  const doc = new Document({
    creator: "VisionScript AI",
    title,
    sections: [{ children }],
  });

  // Packer.toBuffer resolves to a Node Buffer in a Node.js runtime.
  return Packer.toBuffer(doc) as Promise<Buffer>;
}

// --- Paragraph builders -----------------------------------------------------

function sectionHeading(text: string): Paragraph {
  return new Paragraph({
    heading: HeadingLevel.HEADING_1,
    spacing: { before: 280, after: 120 },
    border: {
      bottom: { color: "E5E7EB", space: 4, style: BorderStyle.SINGLE, size: 6 },
    },
    children: [new TextRun({ text, bold: true, color: ACCENT })],
  });
}

function sceneHeading(text: string, meta?: string): Paragraph {
  const runs = [new TextRun({ text, bold: true })];
  if (meta) {
    runs.push(new TextRun({ text: `  ·  ${meta}`, color: MUTED }));
  }
  return new Paragraph({ spacing: { before: 80, after: 40 }, children: runs });
}

function labeledBlock(label: string, value: string): Paragraph[] {
  return [
    new Paragraph({
      spacing: { before: 80, after: 20 },
      children: [new TextRun({ text: label, bold: true })],
    }),
    bodyText(value),
  ];
}

function bodyText(value: string): Paragraph {
  return new Paragraph({
    spacing: { after: 80 },
    children: [new TextRun({ text: value || "—" })],
  });
}

function keyValue(key: string, value: string): Paragraph {
  return new Paragraph({
    spacing: { after: 40 },
    children: [
      new TextRun({ text: `${key}: `, bold: true, color: MUTED }),
      new TextRun({ text: value || "—" }),
    ],
  });
}

function emptyNote(text: string): Paragraph {
  return new Paragraph({
    children: [new TextRun({ text, italics: true, color: MUTED })],
  });
}

function spacer(): Paragraph {
  return new Paragraph({ children: [], spacing: { after: 80 } });
}
