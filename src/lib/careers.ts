// Careers application: field cleaning and length rules for /api/careers. Pure, so it can be tested.
import { cleanField, cleanLine } from "./lead";
import { EMAIL_MAX, isEmail } from "./form-input";

export const CAREERS_LIMITS = { name: 120, email: 254, role: 120, portfolioUrl: 500, message: 5000 } as const;

const WEB_ADDRESS = /^https?:\/\//i;

export interface CareersFields {
  name: string;
  email: string;
  role: string;
  portfolioUrl: string;
  message: string;
  // The optional consent under the message: keep the portfolio on file for future project work.
  keepOnFile: boolean;
}

// The consent's label and the line the success state adds when it was given. One source for the
// form and the tests (tests/careers-keep-on-file.test.ts).
export const KEEP_ON_FILE_LABEL = "If you are not hiring for my role, you may keep my portfolio on file for future project work.";
export const KEEP_ON_FILE_CONFIRMATION = "We have kept your portfolio on file for future project work, as you asked.";

// true from the form's JSON, or "on" from a ticked checkbox in a plain form post (kept ready, though
// the route answers plain posts without reading them); anything else, or nothing, is false. Never a
// reason to refuse the application.
export const readKeepOnFile = (value: unknown): boolean => value === true || value === "on";

// The cleaned fields, tags and surrounding whitespace removed, missing values empty.
export function cleanCareers(body: Record<string, unknown>): CareersFields {
  return {
    name: cleanLine(body.name, CAREERS_LIMITS.name),
    email: cleanLine(body.email, CAREERS_LIMITS.email),
    role: cleanLine(body.role, CAREERS_LIMITS.role),
    portfolioUrl: cleanLine(body.portfolioUrl, CAREERS_LIMITS.portfolioUrl),
    message: cleanField(body.message, CAREERS_LIMITS.message),
    keepOnFile: readKeepOnFile(body.keepOnFile),
  };
}

// A short reason when the application cannot be accepted, otherwise null. Never quotes the value.
export function checkCareers(f: CareersFields): string | null {
  if (!f.name || !f.email || !f.role) return "Name, email, and role are required.";
  // The pattern runs only on an address of a valid length; a longer one fails the length cap below.
  if (f.email.length <= EMAIL_MAX && !isEmail(f.email)) return "Invalid email format.";
  const labels: Record<keyof typeof CAREERS_LIMITS, string> = { name: "Name", email: "Email", role: "Role", portfolioUrl: "Portfolio URL", message: "Message" };
  for (const key of Object.keys(CAREERS_LIMITS) as (keyof typeof CAREERS_LIMITS)[]) {
    if (f[key].length > CAREERS_LIMITS[key]) return `${labels[key]} must be at most ${CAREERS_LIMITS[key].toLocaleString("en-US")} characters`;
  }
  // The portfolio is optional; when given it must be a web address, so it can never become a
  // "javascript:" or other link in an email or in Airtable.
  if (f.portfolioUrl && !WEB_ADDRESS.test(f.portfolioUrl)) return "Portfolio URL must start with http:// or https://";
  return null;
}
