export interface InvestorRegistrationPayload {
  companyName: string;
  firstName: string;
  lastName: string;
  businessTitle?: string;
  city?: string;
  stateProvince?: string;
  state?: string;
  province?: string;
  country?: string;
  email: string;
  phone?: string;
  newsletterOptIn?: boolean;
  signUpForNews?: boolean;
  assetsUnderManagement?: string;
  investorType?: string;
  tellUsAboutYourself?: string;
  referral?: string;
  referredBy?: string;
}

/** Values accepted by the backend's projectStage enum. */
export type ProjectStage =
  | "Explorer"
  | "Developer"
  | "Producer"
  | "Royalty"
  | "Royalty/Streaming"
  | "Project Generator";

export interface CompanyRegistrationPayload {
  companyName: string;
  marketCap?: string;
  primaryExchangeTicker?: string;
  commodity?: string;
  projectStage?: ProjectStage;
  city?: string;
  stateProvince?: string;
  state?: string;
  province?: string;
  country?: string;
  location?: string;
  email: string;
  tellUsAboutYourself?: string;
  referral?: string;
  referredBy?: string;
  newsletterOptIn?: boolean;
  signUpForNews?: boolean;
}

export interface RegistrationResult {
  _id?: string;
  id?: number;
  documentId?: string;
  registrationNumber?: string;
  email?: string;
}

export interface RegistrationApiResponse<T = RegistrationResult> {
  success?: boolean;
  message?: string;
  data?: T;
  errors?: Array<{ field?: string; message: string }>;
}

/**
 * Same-origin proxies for the backend's registration endpoints —
 * see src/app/api/investor-registrations/ and src/app/api/company-registrations/.
 */
export const INVESTOR_REGISTRATIONS_ENDPOINT = "/api/investor-registrations";
export const COMPANY_REGISTRATIONS_ENDPOINT = "/api/company-registrations";

export const REGISTRATION_TIMEOUT_MS = 18_000;

export class RegistrationError extends Error {
  readonly fieldErrors: Array<{ field?: string; message: string }>;
  readonly isTimeout: boolean;

  constructor(
    message: string,
    fieldErrors: Array<{ field?: string; message: string }> = [],
    isTimeout = false
  ) {
    super(message);
    this.name = "RegistrationError";
    this.fieldErrors = fieldErrors;
    this.isTimeout = isTimeout;
  }
}

/**
 * Shared fetch helper with AbortController timeout and parent signal chaining.
 * Reused by both general registrations and student sponsorship submissions.
 */
export async function fetchRegistrationJson<T = RegistrationResult>(
  url: string,
  init: RequestInit,
  options: {
    signal?: AbortSignal;
    timeoutMs?: number;
    fallbackErrorMessage?: string;
    timeoutErrorMessage?: string;
    networkErrorMessage?: string;
  } = {}
): Promise<T> {
  const {
    signal,
    timeoutMs = REGISTRATION_TIMEOUT_MS,
    fallbackErrorMessage = "Request failed",
    timeoutErrorMessage = "The request timed out. Please check your connection and try again.",
    networkErrorMessage = "Unable to submit your registration right now. Please check your connection and try again.",
  } = options;

  const controller = new AbortController();
  let timedOut = false;

  const onParentAbort = () => controller.abort();
  if (signal) {
    if (signal.aborted) {
      controller.abort();
    } else {
      signal.addEventListener("abort", onParentAbort, { once: true });
    }
  }

  const timer = setTimeout(() => {
    timedOut = true;
    controller.abort();
  }, timeoutMs);

  try {
    const res = await fetch(url, {
      ...init,
      signal: controller.signal,
    });

    const json: RegistrationApiResponse<T> = await res
      .json()
      .catch(() => ({
        success: false,
        message: `${fallbackErrorMessage} (${res.status})`,
      }));

    if (!res.ok || !json?.success) {
      throw new RegistrationError(
        json?.message || `${fallbackErrorMessage} (${res.status})`,
        json?.errors ?? []
      );
    }

    return (json.data ?? {}) as T;
  } catch (err: unknown) {
    if (err instanceof RegistrationError) {
      throw err;
    }
    if (timedOut || (err instanceof Error && err.name === "AbortError")) {
      throw new RegistrationError(timeoutErrorMessage, [], true);
    }
    throw new RegistrationError(networkErrorMessage);
  } finally {
    clearTimeout(timer);
    signal?.removeEventListener("abort", onParentAbort);
  }
}

async function submitRegistration(
  endpoint: string,
  payload: InvestorRegistrationPayload | CompanyRegistrationPayload,
  signal?: AbortSignal
): Promise<RegistrationResult> {
  return fetchRegistrationJson<RegistrationResult>(
    endpoint,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    },
    {
      signal,
      timeoutMs: REGISTRATION_TIMEOUT_MS,
      fallbackErrorMessage: "Registration failed",
    }
  );
}

export function submitInvestorRegistration(
  payload: InvestorRegistrationPayload,
  signal?: AbortSignal
): Promise<RegistrationResult> {
  return submitRegistration(INVESTOR_REGISTRATIONS_ENDPOINT, payload, signal);
}

export function submitCompanyRegistration(
  payload: CompanyRegistrationPayload,
  signal?: AbortSignal
): Promise<RegistrationResult> {
  return submitRegistration(COMPANY_REGISTRATIONS_ENDPOINT, payload, signal);
}
