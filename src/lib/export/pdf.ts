import "server-only";

import PDFDocument from "pdfkit";

import type { VideoPlan } from "@/lib/ai/schema";
import { formatGeneratedDate, normalizeHashtag } from "@/lib/export/shared";

/**
 * Renders a generated video plan to a clean, paginated PDF using pdfkit.
 *
 * pdfkit's flowing layout (writing via the cursor rather than absolute
 * coordinates) handles word-wrapping and automatic page breaks, so the document
 * stays readable regardless of length. Only the built-in Helvetica family is
 * used, so no external font files are required. The document contains no
 * internal identifiers — just the title, generated date and plan content.
 */

const FONT = "Helvetica";
const FONT_BOLD = "Helvetica-Bold";
const FONT_ITALIC = "Helvetica-Oblique";

const COLOR_TEXT = "#1f2937";
const COLOR_MUTED = "#6b7280";
const COLOR_ACCENT = "#4f46e5";
const COLOR_RULE = "#e5e7eb";

export function buildPlanPdf(
  title: string,
  plan: VideoPlan,
  generatedAt: string,
): Promise<Buffer> {
  const doc = new PDFDocument({
    size: "A4",
    margins: { top: 56, bottom: 56, left: 56, right: 56 },
    info: { Title: title, Author: "VisionScript AI", Creator: "VisionScript AI" },
    bufferPages: true,
  });

  const chunks: Buffer[] = [];
  doc.on("data", (chunk: Buffer) => chunks.push(chunk));
  const done = new Promise<Buffer>((resolve, reject) => {
    doc.on("end", () => resolve(Buffer.concat(chunks)));
    doc.on("error", reject);
  });

  renderDocument(doc, title, plan, generatedAt);
  doc.end();

  return done;
}

type Doc = InstanceType<typeof PDFDocument>;

function renderDocument(
  doc: Doc,
  title: string,
  plan: VideoPlan,
  generatedAt: string,
): void {
  // --- Title block ----------------------------------------------------------
  doc.fillColor(COLOR_TEXT).font(FONT_BOLD).fontSize(24).text(title);
  doc.moveDown(0.2);
  doc
    .font(FONT)
    .fontSize(11)
    .fillColor(COLOR_MUTED)
    .text("VisionScript AI — Video production plan");
  doc.text(`Generated: ${formatGeneratedDate(generatedAt)}`);
  doc.moveDown(0.6);
  horizontalRule(doc);
  doc.moveDown(0.8);

  // --- Overview -------------------------------------------------------------
  sectionHeading(doc, "Overview");
  labeledBlock(doc, "Concept", plan.concept);
  labeledBlock(doc, "Target audience", plan.target_audience);
  if (plan.audience_pain_point) {
    labeledBlock(doc, "Audience pain point", plan.audience_pain_point);
  }
  labeledBlock(doc, "Hook", plan.hook);

  // --- Script ---------------------------------------------------------------
  sectionHeading(doc, "Script");
  if (plan.script.length) {
    for (const scene of plan.script) {
      sceneHeading(doc, `Scene ${scene.scene_number}`, scene.duration);
      bodyText(doc, scene.narration);
      if (scene.on_screen_text) {
        keyValue(doc, "On-screen", scene.on_screen_text);
      }
      doc.moveDown(0.5);
    }
  } else {
    emptyNote(doc, "No script scenes.");
  }

  // --- Storyboard -----------------------------------------------------------
  sectionHeading(doc, "Storyboard");
  if (plan.storyboard.length) {
    for (const shot of plan.storyboard) {
      sceneHeading(doc, `Scene ${shot.scene_number}`);
      bodyText(doc, shot.shot_description);
      keyValue(doc, "Camera", shot.camera);
      keyValue(doc, "Composition", shot.composition);
      keyValue(doc, "Mood", shot.mood);
      doc.moveDown(0.5);
    }
  } else {
    emptyNote(doc, "No storyboard shots.");
  }

  // --- Image prompts --------------------------------------------------------
  sectionHeading(doc, "Image prompts");
  if (plan.image_prompts.length) {
    for (const item of plan.image_prompts) {
      sceneHeading(doc, `Scene ${item.scene_number}`);
      bodyText(doc, item.prompt);
      keyValue(doc, "Negative", item.negative_prompt);
      keyValue(doc, "Aspect ratio", item.aspect_ratio);
      doc.moveDown(0.5);
    }
  } else {
    emptyNote(doc, "No image prompts.");
  }

  // --- Audio script ---------------------------------------------------------
  sectionHeading(doc, "Audio script");
  keyValue(doc, "Narration language", plan.audio_script.narration_language);
  keyValue(doc, "Background music", plan.audio_script.background_music);
  if (plan.audio_script.sound_effects.length) {
    keyValue(doc, "Sound effects", plan.audio_script.sound_effects.join(", "));
  }
  doc.moveDown(0.4);
  if (plan.audio_script.voiceover.length) {
    for (const line of plan.audio_script.voiceover) {
      sceneHeading(doc, `Scene ${line.scene_number}`, line.tone);
      bodyText(doc, line.text);
      doc.moveDown(0.4);
    }
  }

  // --- Video prompts --------------------------------------------------------
  sectionHeading(doc, "Video prompts");
  if (plan.video_prompt.length) {
    for (const item of plan.video_prompt) {
      sceneHeading(doc, `Scene ${item.scene_number}`);
      bodyText(doc, item.prompt);
      keyValue(doc, "Motion", item.motion);
      keyValue(doc, "Duration", item.duration);
      doc.moveDown(0.5);
    }
  } else {
    emptyNote(doc, "No video prompts.");
  }

  // --- Captions & SEO -------------------------------------------------------
  sectionHeading(doc, "Captions & SEO");
  labeledBlock(doc, "SEO title", plan.seo_title);
  labeledBlock(doc, "Description", plan.description);
  if (plan.captions.length) {
    doc.font(FONT_BOLD).fontSize(11).fillColor(COLOR_TEXT).text("Captions");
    doc.moveDown(0.2);
    for (const caption of plan.captions) {
      bulletText(doc, caption);
    }
    doc.moveDown(0.3);
  }
  if (plan.hashtags.length) {
    const tags = plan.hashtags.map(normalizeHashtag).filter(Boolean).join("  ");
    keyValue(doc, "Hashtags", tags);
  }
  if (plan.call_to_action) {
    labeledBlock(doc, "Call to action", plan.call_to_action);
  }
}

// --- Rendering primitives ---------------------------------------------------

function horizontalRule(doc: Doc): void {
  const y = doc.y;
  doc
    .strokeColor(COLOR_RULE)
    .lineWidth(1)
    .moveTo(doc.page.margins.left, y)
    .lineTo(doc.page.width - doc.page.margins.right, y)
    .stroke();
}

function sectionHeading(doc: Doc, text: string): void {
  doc.moveDown(0.6);
  doc.font(FONT_BOLD).fontSize(15).fillColor(COLOR_ACCENT).text(text);
  doc.moveDown(0.1);
  horizontalRule(doc);
  doc.moveDown(0.4);
}

function sceneHeading(doc: Doc, text: string, meta?: string): void {
  doc.font(FONT_BOLD).fontSize(11).fillColor(COLOR_TEXT).text(text, {
    continued: Boolean(meta),
  });
  if (meta) {
    doc.font(FONT).fillColor(COLOR_MUTED).text(`  ·  ${meta}`);
  }
  doc.moveDown(0.15);
}

function labeledBlock(doc: Doc, label: string, value: string): void {
  doc.font(FONT_BOLD).fontSize(11).fillColor(COLOR_TEXT).text(label);
  doc.moveDown(0.1);
  bodyText(doc, value);
  doc.moveDown(0.4);
}

function bodyText(doc: Doc, value: string): void {
  doc
    .font(FONT)
    .fontSize(10.5)
    .fillColor(COLOR_TEXT)
    .text(value || "—", { align: "left", lineGap: 2 });
}

function keyValue(doc: Doc, key: string, value: string): void {
  doc
    .font(FONT_BOLD)
    .fontSize(10)
    .fillColor(COLOR_MUTED)
    .text(`${key}: `, { continued: true });
  doc.font(FONT).fillColor(COLOR_TEXT).text(value || "—");
}

function bulletText(doc: Doc, value: string): void {
  doc
    .font(FONT)
    .fontSize(10.5)
    .fillColor(COLOR_TEXT)
    .text(`•  ${value}`, { indent: 6, lineGap: 2 });
}

function emptyNote(doc: Doc, text: string): void {
  doc.font(FONT_ITALIC).fontSize(10).fillColor(COLOR_MUTED).text(text);
  doc.moveDown(0.3);
}
