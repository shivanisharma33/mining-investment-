import { NextRequest } from "next/server";
import { handleRegistrationProxy } from "@/lib/registrationProxy";

/**
 * Server-side proxy for investor registration submissions.
 * Requires STRAPI_API_TOKEN and enforces field allowlisting and validation.
 */
export async function POST(request: NextRequest) {
  return handleRegistrationProxy(request, "investor");
}
