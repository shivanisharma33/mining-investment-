import { NextRequest, NextResponse } from "next/server";
import { getSiteName, getStrapiUrl } from "@/lib/strapi";
import {
  trimNonEmpty,
  validateCompanyInput,
  validateInvestorInput,
  ValidationFieldError,
} from "@/lib/registrationValidation";

export type RegistrationTrack = "investor" | "company";

export const UPSTREAM_TIMEOUT_MS = 20_000;

export function requireStrapiToken(contextLabel: string): string | NextResponse {
  const apiToken = process.env.STRAPI_API_TOKEN?.trim();
  if (!apiToken) {
    console.error(`Registration proxy [${contextLabel}]: STRAPI_API_TOKEN is not configured.`);
    return NextResponse.json(
      {
        success: false,
        message: "Registration service is temporarily unavailable. Please try again later.",
      },
      { status: 503 }
    );
  }
  return apiToken;
}

export async function parseJsonBody(
  request: NextRequest
): Promise<Record<string, unknown> | NextResponse> {
  let rawBody: unknown;
  try {
    rawBody = await request.json();
  } catch {
    return NextResponse.json(
      { success: false, message: "Invalid request payload." },
      { status: 400 }
    );
  }

  if (!rawBody || typeof rawBody !== "object" || Array.isArray(rawBody)) {
    return NextResponse.json(
      { success: false, message: "Invalid request payload." },
      { status: 400 }
    );
  }

  return rawBody as Record<string, unknown>;
}

export function resolveNewsletterOptIn(body: Record<string, unknown>): boolean {
  if (typeof body.newsletterOptIn === "boolean") return body.newsletterOptIn;
  if (typeof body.signUpForNews === "boolean") return body.signUpForNews;
  return false;
}

export function formatValidationErrorResponse(errors: ValidationFieldError[]) {
  return NextResponse.json(
    {
      success: false,
      message: errors[0]?.message || "Please check the required registration fields.",
      errors,
    },
    { status: 400 }
  );
}

export async function forwardJsonToStrapi(options: {
  strapiPath: string;
  payload: Record<string, unknown>;
  token: string;
  logLabel: string;
  timeoutMs?: number;
  defaultSuccessMessage?: string;
}): Promise<NextResponse> {
  const {
    strapiPath,
    payload,
    token,
    logLabel,
    timeoutMs = UPSTREAM_TIMEOUT_MS,
    defaultSuccessMessage = "Registration received.",
  } = options;

  try {
    const res = await fetch(getStrapiUrl(strapiPath), {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify(payload),
      cache: "no-store",
      signal: AbortSignal.timeout(timeoutMs),
    });

    const data = await res.json().catch(() => null);
    const dataObj =
      data && typeof data === "object" && !Array.isArray(data)
        ? (data as Record<string, unknown>)
        : null;

    if (!res.ok || dataObj?.success === false) {
      const errorObj =
        dataObj?.error && typeof dataObj.error === "object"
          ? (dataObj.error as Record<string, unknown>)
          : null;

      const safeMessage =
        (typeof dataObj?.message === "string" ? dataObj.message : undefined) ||
        (typeof errorObj?.message === "string" ? errorObj.message : undefined) ||
        `Registration failed (${res.status}).`;

      const fieldErrors = Array.isArray(dataObj?.errors) ? dataObj.errors : [];

      return NextResponse.json(
        {
          success: false,
          message: safeMessage,
          errors: fieldErrors,
        },
        { status: res.ok ? 400 : res.status }
      );
    }

    if (dataObj) {
      return NextResponse.json(
        {
          ...dataObj,
          success: typeof dataObj.success === "boolean" ? dataObj.success : true,
        },
        { status: res.status }
      );
    }

    return NextResponse.json(
      {
        success: true,
        message: defaultSuccessMessage,
        data: {},
      },
      { status: res.status }
    );
  } catch (error: unknown) {
    const isTimeout =
      error instanceof Error &&
      (error.name === "TimeoutError" || error.name === "AbortError");
    console.error(
      `Proxy ${logLabel} Error:`,
      error instanceof Error ? error.message : error
    );
    return NextResponse.json(
      {
        success: false,
        message: isTimeout
          ? "The registration server took too long to respond. Please try again."
          : "Unable to reach the registration service. Please try again shortly.",
      },
      { status: isTimeout ? 504 : 502 }
    );
  }
}

function buildInvestorPayload(body: Record<string, unknown>): Record<string, unknown> {
  const payload: Record<string, unknown> = {
    companyName: trimNonEmpty(body.companyName),
    firstName: trimNonEmpty(body.firstName),
    lastName: trimNonEmpty(body.lastName),
    businessTitle: trimNonEmpty(body.businessTitle),
    city: trimNonEmpty(body.city),
    state: trimNonEmpty(body.state ?? body.stateProvince ?? body.province),
    country: trimNonEmpty(body.country),
    email: trimNonEmpty(body.email),
    phone: trimNonEmpty(body.phone),
    assetsUnderManagement: trimNonEmpty(body.assetsUnderManagement),
    investorType: trimNonEmpty(body.investorType),
    tellUsAboutYourself: trimNonEmpty(body.tellUsAboutYourself),
    newsletterOptIn: resolveNewsletterOptIn(body),
    sourceWebsite: getSiteName(),
  };

  const referral = trimNonEmpty(body.referral ?? body.referredBy);
  if (referral) {
    payload.referral = referral;
  }

  return payload;
}

function buildCompanyPayload(body: Record<string, unknown>): Record<string, unknown> {
  const city = trimNonEmpty(body.city);
  const state = trimNonEmpty(body.state ?? body.stateProvince ?? body.province);
  const country = trimNonEmpty(body.country);
  const location =
    [city, state, country].filter(Boolean).join(", ") ||
    trimNonEmpty(body.location);

  const payload: Record<string, unknown> = {
    companyName: trimNonEmpty(body.companyName),
    city,
    state,
    email: trimNonEmpty(body.email),
    newsletterOptIn: resolveNewsletterOptIn(body),
    sourceWebsite: getSiteName(),
  };

  const optionalFields: Array<[string, string | undefined]> = [
    ["marketCap", trimNonEmpty(body.marketCap)],
    ["primaryExchangeTicker", trimNonEmpty(body.primaryExchangeTicker)],
    ["commodity", trimNonEmpty(body.commodity)],
    ["projectStage", trimNonEmpty(body.projectStage)],
    ["country", country],
    ["location", location],
    ["tellUsAboutYourself", trimNonEmpty(body.tellUsAboutYourself)],
    ["referral", trimNonEmpty(body.referral ?? body.referredBy)],
  ];

  for (const [key, value] of optionalFields) {
    if (value !== undefined) {
      payload[key] = value;
    }
  }

  return payload;
}

/**
 * Shared server-side registration proxy for Investor and Company registrations.
 * Enforces a server-only STRAPI_API_TOKEN (fail-closed), strict field allowlists
 * (preventing mass-assignment of system fields), validation, and server-side
 * `sourceWebsite` and `referral` normalization.
 */
export async function handleRegistrationProxy(
  request: NextRequest,
  track: RegistrationTrack
): Promise<NextResponse> {
  const tokenOrError = requireStrapiToken(track);
  if (tokenOrError instanceof NextResponse) return tokenOrError;

  const bodyOrError = await parseJsonBody(request);
  if (bodyOrError instanceof NextResponse) return bodyOrError;

  const errors =
    track === "investor"
      ? validateInvestorInput(bodyOrError)
      : validateCompanyInput(bodyOrError);

  if (errors.length > 0) {
    return formatValidationErrorResponse(errors);
  }

  const payload =
    track === "investor"
      ? buildInvestorPayload(bodyOrError)
      : buildCompanyPayload(bodyOrError);

  const strapiPath =
    track === "investor"
      ? "/api/Investor-Registrations"
      : "/api/Company-Registrations";

  return forwardJsonToStrapi({
    strapiPath,
    payload,
    token: tokenOrError,
    logLabel: track,
  });
}
