import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";

import { generateProjectPlan } from "@/lib/ai/generate";
import { generateInputSchema } from "@/lib/ai/schema";

/**
 * POST /api/projects/[id]/generate
 *
 * Generates a structured video production plan for a project and saves it to
 * the `generations` table (stage `video_plan`). Auth, ownership, model calls and
 * persistence are all handled server-side by {@link generateProjectPlan}; the
 * Gemini API key never leaves the server.
 *
 * Body (all optional) refines the stored project brief; see `generateInputSchema`.
 */
export async function POST(
  request: NextRequest,
  ctx: { params: Promise<{ id: string }> },
) {
  const { id } = await ctx.params;

  // Tolerate an empty body — everything in it is optional overrides.
  let rawBody: unknown = {};
  try {
    const text = await request.text();
    if (text.trim().length > 0) {
      rawBody = JSON.parse(text);
    }
  } catch {
    return NextResponse.json(
      { error: "Request body must be valid JSON." },
      { status: 400 },
    );
  }

  const parsed = generateInputSchema.safeParse(rawBody);
  if (!parsed.success) {
    return NextResponse.json(
      {
        error: "Invalid request body.",
        fieldErrors: z.flattenError(parsed.error).fieldErrors,
      },
      { status: 400 },
    );
  }

  const result = await generateProjectPlan(id, parsed.data);

  if (!result.ok) {
    return NextResponse.json({ error: result.error }, { status: result.status });
  }

  return NextResponse.json(
    {
      generation_id: result.generationId,
      version: result.version,
      output: result.output,
    },
    { status: 201 },
  );
}
