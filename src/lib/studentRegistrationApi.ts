import {
  fetchRegistrationJson,
  REGISTRATION_TIMEOUT_MS,
  RegistrationError,
} from "@/lib/registrationsApi";
import {
  MAX_UPLOAD_BYTES,
  validateStudentFileMeta,
} from "@/lib/registrationValidation";

export { MAX_UPLOAD_BYTES };

export interface StudentRegistrationPayload {
  firstName?: string;
  lastName?: string;
  fullName?: string;
  email: string;
  phone?: string;
  schoolInstitution?: string;
  collegeUniversity?: string;
  city?: string;
  province?: string;
  stateProvince?: string;
  state?: string;
  degreeLevel?: string;
  areaOfStudy?: string;
  expectedGraduationDate?: string;
  programYearOfStudy?: string;
  preferredLanguage?: string;
  language?: string;
  linkedinProfile?: string;
  whyAttend?: string;
  uniqueSkills?: string;
  futureGoals?: string;
  availableDates?: string;
  travelManagement?: string;
  travelOrigin?: string;
  commitmentAgreed?: boolean | string;
  letterOfInterest?: string;
  newsletterOptIn?: boolean;
  /** Strapi upload id of the resume file, from uploadStudentFile(). */
  resumeCv?: number;
  /** Strapi upload id of the transcript/letter attachment, from uploadStudentFile(). */
  transcript?: number;
}

export interface StudentRegistrationResult {
  id?: number;
  documentId?: string;
  registrationNumber?: string;
  email?: string;
}

export interface UploadedFile {
  id: number;
  name: string;
}

export const STUDENT_REGISTRATIONS_ENDPOINT = "/api/student-registrations";
export const STUDENT_UPLOAD_ENDPOINT = "/api/student-registrations/upload";
export const UPLOAD_TIMEOUT_MS = 45_000;

export class StudentRegistrationError extends RegistrationError {
  constructor(
    message: string,
    fieldErrors: Array<{ field?: string; message: string }> = [],
    isTimeout = false
  ) {
    super(message, fieldErrors, isTimeout);
    this.name = "StudentRegistrationError";
  }
}

export async function uploadStudentFile(
  file: File,
  signal?: AbortSignal
): Promise<UploadedFile> {
  const metaError = validateStudentFileMeta({
    name: file.name,
    size: file.size,
    type: file.type,
  });
  if (metaError) {
    throw new StudentRegistrationError(metaError);
  }

  const body = new FormData();
  body.append("file", file);

  try {
    const uploaded = await fetchRegistrationJson<UploadedFile>(
      STUDENT_UPLOAD_ENDPOINT,
      {
        method: "POST",
        body,
      },
      {
        signal,
        timeoutMs: UPLOAD_TIMEOUT_MS,
        fallbackErrorMessage: `Upload of "${file.name}" failed`,
        timeoutErrorMessage: `Uploading "${file.name}" timed out. Please check your connection and try again.`,
        networkErrorMessage: `Unable to upload "${file.name}" right now. Please check your connection and try again.`,
      }
    );

    if (!uploaded || typeof uploaded.id !== "number") {
      throw new StudentRegistrationError(
        `Upload of "${file.name}" failed. Please try again.`
      );
    }

    return { id: uploaded.id, name: uploaded.name || file.name };
  } catch (err: unknown) {
    if (err instanceof StudentRegistrationError) {
      throw err;
    }
    if (err instanceof RegistrationError) {
      throw new StudentRegistrationError(err.message, err.fieldErrors, err.isTimeout);
    }
    throw new StudentRegistrationError(
      `Upload of "${file.name}" failed. Please try again.`
    );
  }
}

export async function submitStudentRegistration(
  payload: StudentRegistrationPayload,
  signal?: AbortSignal
): Promise<StudentRegistrationResult> {
  try {
    return await fetchRegistrationJson<StudentRegistrationResult>(
      STUDENT_REGISTRATIONS_ENDPOINT,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      },
      {
        signal,
        timeoutMs: REGISTRATION_TIMEOUT_MS,
        fallbackErrorMessage: "Application submission failed",
        networkErrorMessage:
          "Unable to submit your application right now. Please check your connection and try again.",
      }
    );
  } catch (err: unknown) {
    if (err instanceof StudentRegistrationError) {
      throw err;
    }
    if (err instanceof RegistrationError) {
      throw new StudentRegistrationError(err.message, err.fieldErrors, err.isTimeout);
    }
    throw new StudentRegistrationError(
      "Application submission failed. Please try again."
    );
  }
}
