import "server-only";

import {
  geminiResponseSchema,
  videoPlanSchema,
  type VideoPlan,
} from "@/lib/ai/schema";

/**
 * Minimal, dependency-free Gemini client for structured video-plan generation.
 *
 * Talks to the Generative Language REST API directly with `fetch`, so there is
 * no SDK to keep on version. The API key is read from `GEMINI_API_KEY` and sent
 * as a request header — it is server-only and never exposed to the client.
 *
 * Structured output is requested via `responseMimeType: application/json` plus a
 * `responseSchema`, then re-validated with Zod so callers always get a typed,
 * trustworthy `VideoPlan` (or a typed error — this never throws).
 */

const DEFAULT_MODEL = "gemini-2.5-flash";
const API_BASE = "https://generativelanguage.googleapis.com/v1beta";

export type GeminiErrorCode =
  | "config" // missing/invalid env
  | "request" // network error or non-2xx from Gemini
  | "empty" // no content returned (e.g. safety block, truncation)
  | "parse" // response wasn't valid JSON
  | "validation"; // JSON didn't match the expected schema

export type GeminiResult =
  | { ok: true; data: VideoPlan; model: string; tokensUsed: number | null }
  | { ok: false; code: GeminiErrorCode; error: string };

type GeminiPart = { text?: string };
type GeminiCandidate = {
  content?: { parts?: GeminiPart[] };
  finishReason?: string;
};
type GeminiResponseBody = {
  candidates?: GeminiCandidate[];
  usageMetadata?: { totalTokenCount?: number };
  promptFeedback?: { blockReason?: string };
};

/**
 * Generates a structured video plan. Returns a discriminated union; callers map
 * `code` onto user-facing messages / HTTP statuses.
 */
export async function generateVideoPlanWithGemini(params: {
  systemInstruction: string;
  userPrompt: string;
}): Promise<GeminiResult> {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey) {
    return {
      ok: false,
      code: "config",
      error: "GEMINI_API_KEY is not configured on the server.",
    };
  }

  const model = process.env.GEMINI_MODEL?.trim() || DEFAULT_MODEL;
  const url = `${API_BASE}/models/${encodeURIComponent(model)}:generateContent`;

  const requestBody = {
    systemInstruction: { parts: [{ text: params.systemInstruction }] },
    contents: [{ role: "user", parts: [{ text: params.userPrompt }] }],
    generationConfig: {
      responseMimeType: "application/json",
      responseSchema: geminiResponseSchema,
      temperature: 0.9,
      topP: 0.95,
      maxOutputTokens: 8192,
    },
  };

  let response: Response;
  try {
    response = await fetch(url, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-goog-api-key": apiKey,
      },
      body: JSON.stringify(requestBody),
      cache: "no-store",
    });
  } catch (err) {
    return {
      ok: false,
      code: "request",
      error: `Could not reach Gemini: ${(err as Error).message}`,
    };
  }

  if (!response.ok) {
    const detail = await readErrorDetail(response);
    return {
      ok: false,
      code: "request",
      error: `Gemini request failed (${response.status} ${response.statusText})${detail ? `: ${detail}` : ""}`,
    };
  }

  let body: GeminiResponseBody;
  try {
    body = (await response.json()) as GeminiResponseBody;
  } catch {
    return {
      ok: false,
      code: "parse",
      error: "Gemini returned a response that was not valid JSON.",
    };
  }

  const candidate = body.candidates?.[0];
  const text =
    candidate?.content?.parts
      ?.map((part) => part.text ?? "")
      .join("")
      .trim() ?? "";

  if (!text) {
    const reason =
      body.promptFeedback?.blockReason ?? candidate?.finishReason ?? "unknown";
    return {
      ok: false,
      code: "empty",
      error: `Gemini returned no content (reason: ${reason}).`,
    };
  }

  let json: unknown;
  try {
    json = JSON.parse(text);
  } catch {
    logGeminiDebug("parse", { rawPreview: text.slice(0, 2000) });
    return {
      ok: false,
      code: "parse",
      error:
        "The AI response could not be read. Please try generating again.",
    };
  }

  const parsed = videoPlanSchema.safeParse(json);
  if (!parsed.success) {
    logGeminiDebug("validation", {
      issues: parsed.error.issues.slice(0, 10),
      rawPreview: text.slice(0, 2000),
    });
    return {
      ok: false,
      code: "validation",
      error:
        "The AI response was incomplete or malformed. Please try generating again.",
    };
  }

  return {
    ok: true,
    data: parsed.data,
    model,
    tokensUsed: body.usageMetadata?.totalTokenCount ?? null,
  };
}

/** Server-side debug logging — never sent to the client. */
function logGeminiDebug(
  stage: "parse" | "validation",
  detail: Record<string, unknown>,
): void {
  console.error(`[gemini:${stage}]`, detail);
}

/** Best-effort extraction of a useful error message from a failed response. */
async function readErrorDetail(response: Response): Promise<string | null> {
  try {
    const text = await response.text();
    if (!text) return null;
    try {
      const json = JSON.parse(text) as { error?: { message?: string } };
      return json.error?.message ?? text.slice(0, 300);
    } catch {
      return text.slice(0, 300);
    }
  } catch {
    return null;
  }
}
