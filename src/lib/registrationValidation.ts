export const MAX_TELL_US_LENGTH = 5000;
export const MAX_STUDENT_ESSAY_WORDS = 500;
export const MAX_STUDENT_ESSAY_CHARS = 5000;
export const MAX_UPLOAD_BYTES = 10 * 1024 * 1024;

export const ALLOWED_PROJECT_STAGES = [
  "Explorer",
  "Developer",
  "Producer",
  "Royalty",
  "Royalty/Streaming",
  "Project Generator",
] as const;

export const ALLOWED_STUDENT_LANGUAGES = [
  "French",
  "English",
  "Both",
  "Bilingual",
] as const;

export const ALLOWED_DEGREE_LEVELS = [
  "Bachelors",
  "Masters",
  "PhD",
  "Other",
] as const;

export const ALLOWED_YES_NO = ["Yes", "No"] as const;

export const ALLOWED_STUDENT_FILE_EXTENSIONS = [".pdf", ".doc", ".docx"] as const;

export const ALLOWED_STUDENT_MIME_TYPES = new Set<string>([
  "application/pdf",
  "application/msword",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
]);

export type ProjectStageValue = (typeof ALLOWED_PROJECT_STAGES)[number];

export interface ValidationFieldError {
  field: string;
  message: string;
}

/**
 * Validates email format including a non-empty local part, `@`, domain, and
 * at least a 2-character TLD (rejects addresses like `test@invalid`).
 */
export function isValidEmailAddress(email: string): boolean {
  const trimmed = email.trim();
  if (!trimmed || trimmed.length > 254) return false;
  if (trimmed.includes("..")) return false;
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(trimmed);
}

/**
 * Validates an HTTP/HTTPS URL (used for LinkedIn profile links).
 */
export function isValidHttpUrl(value: string): boolean {
  const trimmed = value.trim();
  if (!trimmed || trimmed.length > 500) return false;
  try {
    const parsed = new URL(trimmed);
    return (
      (parsed.protocol === "https:" || parsed.protocol === "http:") &&
      Boolean(parsed.hostname && parsed.hostname.includes("."))
    );
  } catch {
    return false;
  }
}

/**
 * Trims a string value and returns `undefined` if empty or not a string.
 */
export function trimNonEmpty(value: unknown): string | undefined {
  if (typeof value !== "string") return undefined;
  const trimmed = value.trim();
  return trimmed.length > 0 ? trimmed : undefined;
}

export function countWords(text: string): number {
  const trimmed = text.trim();
  if (!trimmed) return 0;
  return trimmed.split(/\s+/).filter(Boolean).length;
}

export function getFileExtension(filename: string): string {
  const idx = filename.lastIndexOf(".");
  return idx >= 0 ? filename.slice(idx).toLowerCase() : "";
}

/**
 * Validates client/server file metadata (name, extension, MIME type, size).
 */
export function validateStudentFileMeta(file: {
  name: string;
  size: number;
  type?: string;
}): string | null {
  const ext = getFileExtension(file.name);
  if (!(ALLOWED_STUDENT_FILE_EXTENSIONS as readonly string[]).includes(ext)) {
    return `"${file.name}" is not a supported file type. Please upload a PDF, DOC, or DOCX file.`;
  }

  // Some browsers/OSes report an empty MIME type for .doc/.docx; if a MIME type
  // is present, ensure it is on the allowlist.
  const mime = (file.type || "").trim().toLowerCase();
  if (mime && !ALLOWED_STUDENT_MIME_TYPES.has(mime)) {
    return `"${file.name}" has an unsupported file format (${mime}). Please upload a PDF, DOC, or DOCX file.`;
  }

  if (file.size <= 0) {
    return `"${file.name}" appears to be empty. Please upload a valid document.`;
  }

  if (file.size > MAX_UPLOAD_BYTES) {
    return `"${file.name}" is larger than 10MB. Please upload a smaller file.`;
  }

  return null;
}

/**
 * Verifies file magic bytes on the server so renamed executables/HTML/etc.
 * cannot masquerade as PDF, DOC, or DOCX documents.
 */
export function matchesDocumentMagicBytes(
  bytes: Uint8Array,
  extension: string
): boolean {
  if (bytes.length < 4) return false;

  // PDF: %PDF- (0x25 0x50 0x44 0x46 0x2D)
  if (extension === ".pdf") {
    return (
      bytes.length >= 5 &&
      bytes[0] === 0x25 &&
      bytes[1] === 0x50 &&
      bytes[2] === 0x44 &&
      bytes[3] === 0x46 &&
      bytes[4] === 0x2d
    );
  }

  // DOC (OLE2 Compound File): D0 CF 11 E0 A1 B1 1A E1
  if (extension === ".doc") {
    return (
      bytes.length >= 8 &&
      bytes[0] === 0xd0 &&
      bytes[1] === 0xcf &&
      bytes[2] === 0x11 &&
      bytes[3] === 0xe0 &&
      bytes[4] === 0xa1 &&
      bytes[5] === 0xb1 &&
      bytes[6] === 0x1a &&
      bytes[7] === 0xe1
    );
  }

  // DOCX (OOXML ZIP): PK\x03\x04 (0x50 0x4B 0x03 0x04)
  if (extension === ".docx") {
    return (
      bytes[0] === 0x50 &&
      bytes[1] === 0x4b &&
      bytes[2] === 0x03 &&
      bytes[3] === 0x04
    );
  }

  return false;
}

export function validateInvestorInput(
  raw: Record<string, unknown>
): ValidationFieldError[] {
  const errors: ValidationFieldError[] = [];

  const requiredFields: Array<[string, string, unknown]> = [
    ["companyName", "Company Name is required.", raw.companyName],
    ["firstName", "First Name is required.", raw.firstName],
    ["lastName", "Last Name is required.", raw.lastName],
    ["businessTitle", "Business Title is required.", raw.businessTitle],
    ["city", "City is required.", raw.city],
    [
      "state",
      "State / Province is required.",
      raw.state ?? raw.stateProvince ?? raw.province,
    ],
    ["country", "Country is required.", raw.country],
    ["email", "Email is required.", raw.email],
    ["phone", "Phone is required.", raw.phone],
    [
      "assetsUnderManagement",
      "Assets Under Management is required.",
      raw.assetsUnderManagement,
    ],
    ["investorType", "Investor Type is required.", raw.investorType],
    [
      "tellUsAboutYourself",
      "Tell Us About Yourself is required.",
      raw.tellUsAboutYourself,
    ],
  ];

  for (const [field, message, value] of requiredFields) {
    if (!trimNonEmpty(value)) {
      errors.push({ field, message });
    }
  }

  const email = trimNonEmpty(raw.email);
  if (email && !isValidEmailAddress(email)) {
    errors.push({
      field: "email",
      message: "Please enter a valid email address (e.g. name@company.com).",
    });
  }

  const about = trimNonEmpty(raw.tellUsAboutYourself);
  if (about && about.length > MAX_TELL_US_LENGTH) {
    errors.push({
      field: "tellUsAboutYourself",
      message: `Tell Us About Yourself must be ${MAX_TELL_US_LENGTH} characters or fewer.`,
    });
  }

  return errors;
}

export function validateCompanyInput(
  raw: Record<string, unknown>
): ValidationFieldError[] {
  const errors: ValidationFieldError[] = [];

  const requiredFields: Array<[string, string, unknown]> = [
    ["companyName", "Company Name is required.", raw.companyName],
    ["city", "City is required.", raw.city],
    [
      "state",
      "State / Province is required.",
      raw.state ?? raw.stateProvince ?? raw.province,
    ],
    ["email", "Email is required.", raw.email],
  ];

  for (const [field, message, value] of requiredFields) {
    if (!trimNonEmpty(value)) {
      errors.push({ field, message });
    }
  }

  const email = trimNonEmpty(raw.email);
  if (email && !isValidEmailAddress(email)) {
    errors.push({
      field: "email",
      message: "Please enter a valid email address (e.g. contact@company.com).",
    });
  }

  const about = trimNonEmpty(raw.tellUsAboutYourself);
  if (about && about.length > MAX_TELL_US_LENGTH) {
    errors.push({
      field: "tellUsAboutYourself",
      message: `Tell Us About Yourself must be ${MAX_TELL_US_LENGTH} characters or fewer.`,
    });
  }

  const projectStage = trimNonEmpty(raw.projectStage);
  if (
    projectStage &&
    !(ALLOWED_PROJECT_STAGES as readonly string[]).includes(projectStage)
  ) {
    errors.push({
      field: "projectStage",
      message: "Please select a valid Project Stage.",
    });
  }

  return errors;
}

export function validateStudentInput(
  raw: Record<string, unknown>,
  options: { requireResumeMediaId?: boolean } = {}
): ValidationFieldError[] {
  const errors: ValidationFieldError[] = [];

  const fullName = trimNonEmpty(raw.fullName);
  const firstName = trimNonEmpty(raw.firstName);
  const lastName = trimNonEmpty(raw.lastName);
  if (!fullName && (!firstName || !lastName)) {
    errors.push({ field: "fullName", message: "Full Name is required." });
  }

  const requiredFields: Array<[string, string, unknown]> = [
    ["email", "Email Address is required.", raw.email],
    ["phone", "Phone Number is required.", raw.phone],
    [
      "language",
      "Language preference is required.",
      raw.preferredLanguage ?? raw.language,
    ],
    ["linkedinProfile", "LinkedIn Profile URL is required.", raw.linkedinProfile],
    [
      "collegeUniversity",
      "College / University is required.",
      raw.collegeUniversity ?? raw.schoolInstitution,
    ],
    ["city", "City is required.", raw.city],
    [
      "province",
      "State / Province is required.",
      raw.province ?? raw.stateProvince ?? raw.state,
    ],
    ["degreeLevel", "Degree Level is required.", raw.degreeLevel],
    ["areaOfStudy", "Area of Study is required.", raw.areaOfStudy],
    [
      "expectedGraduationDate",
      "Expected Graduation Date is required.",
      raw.expectedGraduationDate,
    ],
    [
      "whyAttend",
      "Please answer why you want to attend THE Student Partnership Program.",
      raw.whyAttend,
    ],
    [
      "uniqueSkills",
      "Please describe the unique skills or perspective you would bring.",
      raw.uniqueSkills,
    ],
    [
      "futureGoals",
      "Please describe where you see yourself in the future.",
      raw.futureGoals,
    ],
    ["availableDates", "Availability confirmation is required.", raw.availableDates],
    [
      "travelManagement",
      "Montreal travel confirmation is required.",
      raw.travelManagement,
    ],
    ["travelOrigin", "Travel origin is required.", raw.travelOrigin],
    [
      "commitmentAgreed",
      "Program commitment confirmation is required.",
      typeof raw.commitmentAgreed === "boolean"
        ? raw.commitmentAgreed
          ? "Yes"
          : "No"
        : raw.commitmentAgreed,
    ],
  ];

  for (const [field, message, value] of requiredFields) {
    if (!trimNonEmpty(value)) {
      errors.push({ field, message });
    }
  }

  const email = trimNonEmpty(raw.email);
  if (email && !isValidEmailAddress(email)) {
    errors.push({
      field: "email",
      message: "Please enter a valid email address (e.g. name@university.ca).",
    });
  }

  const linkedin = trimNonEmpty(raw.linkedinProfile);
  if (linkedin && !isValidHttpUrl(linkedin)) {
    errors.push({
      field: "linkedinProfile",
      message: "Please enter a valid URL starting with https:// or http://.",
    });
  }

  const language = trimNonEmpty(raw.preferredLanguage ?? raw.language);
  if (
    language &&
    !(ALLOWED_STUDENT_LANGUAGES as readonly string[]).includes(language)
  ) {
    errors.push({
      field: "language",
      message: "Please select a valid Language preference.",
    });
  }

  const degree = trimNonEmpty(raw.degreeLevel);
  if (degree && !(ALLOWED_DEGREE_LEVELS as readonly string[]).includes(degree)) {
    errors.push({
      field: "degreeLevel",
      message: "Please select a valid Degree Level.",
    });
  }

  const essayChecks: Array<[string, string, unknown]> = [
    ["whyAttend", "Why Attend response", raw.whyAttend],
    ["uniqueSkills", "Unique Skills response", raw.uniqueSkills],
    ["futureGoals", "Future Goals response", raw.futureGoals],
  ];

  for (const [field, label, val] of essayChecks) {
    const txt = trimNonEmpty(val);
    if (!txt) continue;
    if (countWords(txt) > MAX_STUDENT_ESSAY_WORDS) {
      errors.push({
        field,
        message: `${label} exceeds the ${MAX_STUDENT_ESSAY_WORDS}-word limit.`,
      });
    } else if (txt.length > MAX_STUDENT_ESSAY_CHARS) {
      errors.push({
        field,
        message: `${label} exceeds ${MAX_STUDENT_ESSAY_CHARS} characters.`,
      });
    }
  }

  if (options.requireResumeMediaId) {
    const resumeId = raw.resumeCv ?? raw.resumeCV;
    if (typeof resumeId !== "number" || !Number.isInteger(resumeId) || resumeId <= 0) {
      errors.push({
        field: "resumeCv",
        message: "Please upload your resume / CV document.",
      });
    }
  }

  return errors;
}
