import { NextRequest, NextResponse } from "next/server";
import { getStrapiUrl } from "@/lib/strapi";
import { requireStrapiToken } from "@/lib/registrationProxy";
import {
  getFileExtension,
  matchesDocumentMagicBytes,
  MAX_UPLOAD_BYTES,
  validateStudentFileMeta,
} from "@/lib/registrationValidation";

const UPLOAD_TIMEOUT_MS = 45_000;

const SAFE_MIME_BY_EXTENSION: Record<string, string> = {
  ".pdf": "application/pdf",
  ".doc": "application/msword",
  ".docx":
    "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
};

function sanitizeFilename(originalName: string, extension: string): string {
  const base = originalName.split(/[/\\]/).pop() || `document${extension}`;
  const stem = base.slice(0, base.length - extension.length) || "document";
  const cleanedStem = stem.replace(/[^a-zA-Z0-9._-]/g, "_").slice(0, 80) || "document";
  return `${cleanedStem}${extension}`;
}

/**
 * Authenticated server-side upload proxy for student resumes and transcripts.
 * Validates extension, MIME type, size, and file magic bytes before uploading
 * to Strapi `/api/upload` with STRAPI_API_TOKEN. Never returns internal Strapi
 * file URLs to the client.
 */
export async function POST(request: NextRequest) {
  const tokenOrError = requireStrapiToken("student-upload");
  if (tokenOrError instanceof NextResponse) return tokenOrError;

  let formData: FormData;
  try {
    formData = await request.formData();
  } catch {
    return NextResponse.json(
      { success: false, message: "Invalid multipart upload payload." },
      { status: 400 }
    );
  }

  const candidate = formData.get("file") ?? formData.get("files");
  if (!(candidate instanceof File)) {
    return NextResponse.json(
      { success: false, message: "Please attach a PDF, DOC, or DOCX file." },
      { status: 400 }
    );
  }

  const metaError = validateStudentFileMeta({
    name: candidate.name,
    size: candidate.size,
    type: candidate.type,
  });
  if (metaError) {
    const status = candidate.size > MAX_UPLOAD_BYTES ? 413 : 400;
    return NextResponse.json({ success: false, message: metaError }, { status });
  }

  const ext = getFileExtension(candidate.name);
  const buffer = await candidate.arrayBuffer();
  const headerBytes = new Uint8Array(buffer.slice(0, 8));

  if (!matchesDocumentMagicBytes(headerBytes, ext)) {
    return NextResponse.json(
      {
        success: false,
        message: `"${candidate.name}" does not match a valid PDF, DOC, or DOCX document.`,
      },
      { status: 400 }
    );
  }

  const safeFilename = sanitizeFilename(candidate.name, ext);
  const safeMime = SAFE_MIME_BY_EXTENSION[ext] || "application/octet-stream";
  const upstreamForm = new FormData();
  upstreamForm.append("files", new Blob([buffer], { type: safeMime }), safeFilename);

  try {
    const res = await fetch(getStrapiUrl("/api/upload"), {
      method: "POST",
      headers: {
        Authorization: `Bearer ${tokenOrError}`,
      },
      body: upstreamForm,
      cache: "no-store",
      signal: AbortSignal.timeout(UPLOAD_TIMEOUT_MS),
    });

    const json = await res.json().catch(() => null);
    if (!res.ok) {
      const errorMessage =
        (json &&
        typeof json === "object" &&
        "error" in json &&
        json.error &&
        typeof json.error === "object" &&
        "message" in json.error &&
        typeof json.error.message === "string"
          ? json.error.message
          : undefined) || `File upload failed (${res.status}).`;

      return NextResponse.json(
        { success: false, message: errorMessage },
        { status: res.status }
      );
    }

    const uploaded = Array.isArray(json) ? json[0] : null;
    if (!uploaded || typeof uploaded.id !== "number") {
      return NextResponse.json(
        { success: false, message: "File upload failed. Please try again." },
        { status: 502 }
      );
    }

    // Do not return Strapi media URLs to the browser.
    return NextResponse.json(
      {
        success: true,
        data: {
          id: uploaded.id,
          name: safeFilename,
        },
      },
      { status: 201 }
    );
  } catch (error: unknown) {
    const isTimeout =
      error instanceof Error &&
      (error.name === "TimeoutError" || error.name === "AbortError");
    console.error(
      "Proxy Student Upload Error:",
      error instanceof Error ? error.message : error
    );
    return NextResponse.json(
      {
        success: false,
        message: isTimeout
          ? "The file upload timed out. Please try again."
          : "Unable to upload your document right now. Please try again shortly.",
      },
      { status: isTimeout ? 504 : 502 }
    );
  }
}
