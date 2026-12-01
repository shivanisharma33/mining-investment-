import { NextRequest, NextResponse } from "next/server";
import { getSiteName } from "@/lib/strapi";
import {
  formatValidationErrorResponse,
  forwardJsonToStrapi,
  parseJsonBody,
  requireStrapiToken,
  resolveNewsletterOptIn,
} from "@/lib/registrationProxy";
import {
  trimNonEmpty,
  validateStudentInput,
} from "@/lib/registrationValidation";

function normalizeLanguage(lang: unknown): string | undefined {
  const raw = trimNonEmpty(lang);
  if (!raw) return undefined;
  const lower = raw.toLowerCase();
  if (lower === "both" || lower === "bilingual") return "Bilingual";
  if (lower === "french" || lower === "français" || lower === "francais") return "French";
  if (lower === "english") return "English";
  return raw;
}

function parsePositiveMediaId(value: unknown): number | undefined {
  if (typeof value === "number" && Number.isInteger(value) && value > 0) {
    return value;
  }
  return undefined;
}

/**
 * Server-side proxy for student sponsorship applications, forwarded to Strapi
 * `/api/student-sponsorships`. Enforces STRAPI_API_TOKEN (fail-closed),
 * explicit field allowlisting, server-side `sourceWebsite`, and validation.
 */
export async function POST(request: NextRequest) {
  const tokenOrError = requireStrapiToken("student");
  if (tokenOrError instanceof NextResponse) return tokenOrError;

  const bodyOrError = await parseJsonBody(request);
  if (bodyOrError instanceof NextResponse) return bodyOrError;

  const errors = validateStudentInput(bodyOrError, {
    requireResumeMediaId: true,
  });
  if (errors.length > 0) {
    return formatValidationErrorResponse(errors);
  }

  let firstName = trimNonEmpty(bodyOrError.firstName);
  let lastName = trimNonEmpty(bodyOrError.lastName);
  const fullName = trimNonEmpty(bodyOrError.fullName);
  if ((!firstName || !lastName) && fullName) {
    const parts = fullName.split(/\s+/).filter(Boolean);
    firstName = parts[0] || fullName;
    lastName = parts.slice(1).join(" ") || parts[0];
  }

  const collegeUniversity = trimNonEmpty(
    bodyOrError.collegeUniversity ?? bodyOrError.schoolInstitution ?? bodyOrError.currentSchool
  );
  const city = trimNonEmpty(bodyOrError.city);
  const province = trimNonEmpty(
    bodyOrError.province ?? bodyOrError.stateProvince ?? bodyOrError.state
  );
  const degreeLevel = trimNonEmpty(bodyOrError.degreeLevel);
  const areaOfStudy = trimNonEmpty(bodyOrError.areaOfStudy);
  const expectedGraduationDate = trimNonEmpty(bodyOrError.expectedGraduationDate);
  const linkedinProfile = trimNonEmpty(bodyOrError.linkedinProfile);

  const whyAttend = trimNonEmpty(bodyOrError.whyAttend);
  const uniqueSkills = trimNonEmpty(bodyOrError.uniqueSkills);
  const futureGoals = trimNonEmpty(bodyOrError.futureGoals);

  const availableDates = trimNonEmpty(bodyOrError.availableDates);
  const travelManagement = trimNonEmpty(bodyOrError.travelManagement);
  const travelOrigin = trimNonEmpty(bodyOrError.travelOrigin);
  const commitmentAgreed =
    bodyOrError.commitmentAgreed === true ||
    bodyOrError.commitmentAgreed === "Yes" ||
    bodyOrError.commitmentAgreed === "yes";

  const programSummary = [degreeLevel, areaOfStudy].filter(Boolean).join(" in ");
  const gradSummary = expectedGraduationDate ? ` (Expected: ${expectedGraduationDate})` : "";
  const programYearOfStudy = trimNonEmpty(
    bodyOrError.programYearOfStudy ??
      (programSummary ? `${programSummary}${gradSummary}` : undefined)
  );

  const dossierSections: string[] = [];
  const candidateNote = trimNonEmpty(bodyOrError.letterOfInterest);
  if (candidateNote) {
    dossierSections.push(`### Candidate Cover Note\n${candidateNote}`);
  }

  dossierSections.push(`### Schooling Details
- College / University: ${collegeUniversity || "N/A"}
- City: ${city || "N/A"}
- State / Province: ${province || "N/A"}
- Degree Level: ${degreeLevel || "N/A"}
- Area of Study: ${areaOfStudy || "N/A"}
- Expected Graduation Date: ${expectedGraduationDate || "N/A"}
- LinkedIn: ${linkedinProfile || "N/A"}`);

  dossierSections.push(`### Application Questions
1. Why do you want to attend THE Student Partnership Program?
${whyAttend || "N/A"}

2. What unique skills / perspective would you bring to THE Program?
${uniqueSkills || "N/A"}

3. Where do you see yourself in the future?
${futureGoals || "N/A"}`);

  dossierSections.push(`### Availability & Logistics
- Available May 31 - June 3: ${availableDates || "N/A"}
- Travel to/from Montreal manageable: ${travelManagement || "N/A"}
- Traveling from (province / city / airport): ${travelOrigin || "N/A"}
- Full program commitment agreed: ${commitmentAgreed ? "Yes" : "No"}`);

  const data: Record<string, unknown> = {
    firstName,
    lastName,
    fullName,
    email: trimNonEmpty(bodyOrError.email),
    phone: trimNonEmpty(bodyOrError.phone),
    schoolInstitution: collegeUniversity,
    programYearOfStudy,
    preferredLanguage: normalizeLanguage(
      bodyOrError.preferredLanguage ?? bodyOrError.language
    ),
    letterOfInterest: dossierSections.join("\n\n"),
    newsletterOptIn: resolveNewsletterOptIn(bodyOrError),
    sourceWebsite: getSiteName(),
    collegeUniversity,
    city,
    province,
    state: province,
    stateProvince: province,
    degreeLevel,
    areaOfStudy,
    expectedGraduationDate,
    linkedinProfile,
    whyAttend,
    uniqueSkills,
    futureGoals,
    availableDates,
    travelManagement,
    travelOrigin,
    commitmentAgreed,
  };

  const resumeId = parsePositiveMediaId(bodyOrError.resumeCv ?? bodyOrError.resumeCV);
  if (resumeId !== undefined) {
    data.resumeCv = resumeId;
  }

  const transcriptId = parsePositiveMediaId(bodyOrError.transcript);
  if (transcriptId !== undefined) {
    data.transcript = transcriptId;
  }

  for (const key of Object.keys(data)) {
    if (data[key] === undefined) delete data[key];
  }

  return forwardJsonToStrapi({
    strapiPath: "/api/student-sponsorships",
    payload: { data },
    token: tokenOrError,
    logLabel: "Student Sponsorship",
    defaultSuccessMessage: "Application received.",
  });
}
