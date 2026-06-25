import { NextResponse, type NextRequest } from "next/server";

import { getUser } from "@/lib/auth/dal";
import { createClient } from "@/lib/supabase/server";
import { getProject } from "@/lib/projects/queries";
import { getLatestVideoPlan } from "@/lib/ai/queries";
import { buildPlanPdf } from "@/lib/export/pdf";
import { buildPlanDocx } from "@/lib/export/docx";
import {
  buildExportJson,
  exportFilename,
  isExportFormat,
  mimeFor,
  type ExportFormat,
} from "@/lib/export/shared";
import type { Json } from "@/types/database";

/**
 * GET /api/projects/[id]/export?format=json|pdf|docx
 *
 * Server-side export of a project's latest generated video plan. Auth and
 * ownership are enforced via the session (RLS + explicit user filter in the
 * query helpers). The generated file never contains internal identifiers — only
 * the project title, generated date and plan content. A best-effort row is
 * written to the `exports` table for history; failures there never block the
 * download.
 */

// pdfkit reads its bundled font metrics from disk, so this must run on Node.
export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(
  request: NextRequest,
  ctx: { params: Promise<{ id: string }> },
) {
  const { id } = await ctx.params;

  const formatParam = (
    request.nextUrl.searchParams.get("format") ?? "json"
  ).toLowerCase();

  if (!isExportFormat(formatParam)) {
    return NextResponse.json(
      { error: "Unsupported format. Use one of: json, pdf, docx." },
      { status: 400 },
    );
  }
  const format: ExportFormat = formatParam;

  const user = await getUser();
  if (!user) {
    return NextResponse.json(
      { error: "You must be signed in." },
      { status: 401 },
    );
  }

  const project = await getProject(id);
  if (!project) {
    return NextResponse.json(
      { error: "Project not found or you do not have access to it." },
      { status: 404 },
    );
  }

  const latest = await getLatestVideoPlan(id);
  if (!latest) {
    return NextResponse.json(
      { error: "Generate a video plan before exporting this project." },
      { status: 404 },
    );
  }

  const filename = exportFilename(project.title, format, latest.createdAt);

  let body: Buffer | string;
  try {
    if (format === "pdf") {
      body = await buildPlanPdf(project.title, latest.plan, latest.createdAt);
    } else if (format === "docx") {
      body = await buildPlanDocx(project.title, latest.plan, latest.createdAt);
    } else {
      body = buildExportJson(project.title, latest.plan, latest.createdAt);
    }
  } catch (error) {
    return NextResponse.json(
      {
        error: `Could not generate the ${format.toUpperCase()} export.`,
        detail: error instanceof Error ? error.message : undefined,
      },
      { status: 500 },
    );
  }

  const bytes =
    typeof body === "string" ? Buffer.from(body, "utf-8") : body;

  // Best-effort export history + metering. Never fail the download for this.
  await recordExport({
    projectId: id,
    userId: user.id,
    format,
    filename,
    title: project.title,
    generatedAt: latest.createdAt,
    planVersion: latest.version,
    byteSize: bytes.byteLength,
  });

  return new NextResponse(new Uint8Array(bytes), {
    status: 200,
    headers: {
      "Content-Type": mimeFor(format),
      "Content-Length": String(bytes.byteLength),
      "Content-Disposition": `attachment; filename="${filename}"`,
      "Cache-Control": "no-store",
    },
  });
}

async function recordExport(args: {
  projectId: string;
  userId: string;
  format: ExportFormat;
  filename: string;
  title: string;
  generatedAt: string;
  planVersion: number;
  byteSize: number;
}): Promise<void> {
  try {
    const supabase = await createClient();
    const metadata: Json = {
      filename: args.filename,
      title: args.title,
      generated_at: args.generatedAt,
      plan_version: args.planVersion,
      byte_size: args.byteSize,
    };

    await supabase.from("exports").insert({
      project_id: args.projectId,
      user_id: args.userId,
      format: args.format,
      status: "completed",
      metadata,
    });

    await supabase.from("usage_logs").insert({
      user_id: args.userId,
      project_id: args.projectId,
      action: "export",
      metadata: { format: args.format } as Json,
    });
  } catch {
    // History/metering is non-critical; the file has already been generated.
  }
}
