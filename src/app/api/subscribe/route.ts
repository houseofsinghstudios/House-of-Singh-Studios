import { N8N_TIMEOUT_MS, n8nTarget, postToN8n } from "@/lib/n8n";
import { refuseRequest } from "@/lib/request-guards";
import { noScriptPost } from "@/lib/no-script-page";
import { clientAddresses, createRateLimiter } from "@/lib/rate-limit";
import { cleanField } from "@/lib/lead";
import { checkSubscribeEmail, SUBSCRIBE_EMAIL_MAX } from "@/lib/subscribe";
import { bodyTooLarge, parseJson, readBodyText } from "@/lib/request-body";
import { cleanSubmissionId } from "@/lib/form-input";
import { errorName, json, N8N_FAILED, routeLog } from "@/lib/api-response";

// Long enough to outlive the wait for n8n (N8N_TIMEOUT_MS, 25 seconds) on any Vercel plan setting.
export const maxDuration = 30;

const log = routeLog("subscribe");

// Signup points the n8n workflow stores in Airtable. Anything else is recorded as the footer.
const SOURCES = ["footer-subscribe", "article", "brand-pulse"];
const DEFAULT_SOURCE = "footer-subscribe";

// Five requests a minute per address, the shared in memory limiter.
const isRateLimited = createRateLimiter(5);

// Logs never include the email address or the webhook URL.
export async function POST(request: Request) {
  try {
    // The article form posted by the browser itself, before JavaScript ran: a written answer, nothing read.
    const noScript = noScriptPost(request, { heading: "You are not subscribed yet.", backHref: "/insights", backLabel: "Insights" });
    if (noScript) return noScript;
    // Only JSON from the site itself (src/lib/request-guards.ts), before the rate limiter or the body.
    const refused = refuseRequest(request);
    if (refused) return refused;

    if (isRateLimited(clientAddresses(request))) {
      return json({ success: false, error: "Too many requests. Please try again later." }, 429);
    }

    // Over 64 KB is refused before anything is parsed.
    const text = await readBodyText(request);
    if (text === null) return bodyTooLarge();
    // Not JSON (or not an object): a 400, like every form route.
    const body = parseJson(text) as Record<string, unknown> | null;
    if (!body || typeof body !== "object") {
      return json({ success: false, error: "Invalid request" }, 400);
    }
    // A filled honeypot is a bot: answer as if it worked, send nothing.
    if (typeof body.honeypot === "string" && body.honeypot.trim()) {
      return json({ success: true });
    }
    const { source } = body;
    const email = cleanField(body.email, SUBSCRIBE_EMAIL_MAX);
    const invalid = checkSubscribeEmail(email);
    if (invalid) {
      return json({ success: false, error: invalid }, 400);
    }

    const submissionId = cleanSubmissionId(body.submissionId);
    const target = n8nTarget("N8N_SUBSCRIBE_WEBHOOK_URL");
    if ("missing" in target) {
      log.error(`${target.missing} is not configured`);
      return json({ success: false }, 500);
    }

    const response = await postToN8n(
      target,
      {
        email,
        source: typeof source === "string" && SOURCES.includes(source) ? source : DEFAULT_SOURCE,
        // The form's id for this signup, the same on a retry, for de-duplication in n8n.
        ...(submissionId && { submissionId }),
        subscribedAt: new Date().toISOString(),
      },
      N8N_TIMEOUT_MS,
    );

    // n8n answers only after storing and alerting, so a non 2xx status is a real failure.
    if (!response.ok) {
      log.error(`n8n webhook failed with status ${response.status}`);
      return json({ success: false }, N8N_FAILED);
    }

    return json({ success: true });
  } catch (err) {
    if (err instanceof Error && err.name === "TimeoutError") {
      log.error(`n8n webhook timed out after ${N8N_TIMEOUT_MS / 1000} seconds`);
      return json({ success: false }, 504);
    }
    // Name only: error messages can quote the request body.
    log.error(`request failed: ${errorName(err)}`);
    return json({ success: false }, 500);
  }
}
