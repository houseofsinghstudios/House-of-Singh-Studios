import { N8N_TIMEOUT_MS, n8nTarget, postToN8n } from "@/lib/n8n";
import { refuseRequest } from "@/lib/request-guards";
import { buildPayload, deliveryKey, parseEvent } from "@/lib/project-planner/events-server";
import { clientAddresses, clientIp, createRateLimiter, platformIp } from "@/lib/rate-limit";
import { bodyTooLarge, parseJson, readBodyText } from "@/lib/request-body";
import { errorName, json, N8N_FAILED, routeLog } from "@/lib/api-response";

// Long enough to outlive the wait for n8n (N8N_TIMEOUT_MS, 25 seconds) on any Vercel plan setting.
export const maxDuration = 30;

const log = routeLog("project-planner");

// Project Planner events: started, viewed, call_clicked, sent. The brief is always recomputed here
// with the same rule based engine; whatever the browser sends is ignored. No prices.
// Logs record only the event type and outcome. Never a name, email, note, website, full referrer,
// the webhook URL or the n8n response body: Vercel keeps logs.

// Same limiter as Brand Pulse: 20 per minute per IP, per serverless instance (see rate-limit.ts).
const isRateLimited = createRateLimiter(20);

// Within one instance, an event already accepted by n8n from the same address is not sent twice
// (deliveryKey). n8n remains the authority across instances: it deduplicates on eventIdempotencyKey.
const delivered = new Set<string>();
const DELIVERED_MAX = 5000;

export async function POST(request: Request) {
  try {
    // Only JSON from the site itself (src/lib/request-guards.ts), before the rate limiter or the body.
    const refused = refuseRequest(request);
    if (refused) return refused;

    if (isRateLimited(clientAddresses(request))) {
      log.info("rate limit exceeded");
      return json({ success: false, error: "Too many requests. Please try again later." }, 429);
    }

    // Over 64 KB is refused before anything is parsed.
    const text = await readBodyText(request);
    if (text === null) return bodyTooLarge();
    const body: unknown = parseJson(text);
    const parsed = parseEvent(body);
    if (typeof parsed === "string") {
      log.info(`rejected: ${parsed.toLowerCase()}`);
      return json({ success: false, error: parsed }, 400);
    }
    if (parsed.event === "sent" && parsed.honeypot) {
      log.info("sent: honeypot filled, ignored");
      return json({ success: true });
    }

    const key = deliveryKey(parsed.briefId, parsed.event, platformIp(request) ?? clientIp(request));
    if (delivered.has(key)) {
      log.info(`${parsed.event}: duplicate, already delivered`);
      return json({ success: true });
    }

    const target = n8nTarget("N8N_PROJECT_PLANNER_WEBHOOK_URL");
    if ("missing" in target) {
      log.error(`${target.missing} is not configured`);
      return json({ success: false, error: "Server configuration error" }, 500);
    }

    const response = await postToN8n(target, buildPayload(parsed, new Date().toISOString()), N8N_TIMEOUT_MS);

    if (!response.ok) {
      log.error(`${parsed.event}: n8n webhook failed with status ${response.status}`);
      return json({ success: false }, N8N_FAILED);
    }

    if (delivered.size >= DELIVERED_MAX) delivered.clear();
    delivered.add(key);
    log.info(`${parsed.event}: forwarded to n8n`);
    return json({ success: true });
  } catch (err) {
    if (err instanceof Error && err.name === "TimeoutError") {
      log.error(`n8n webhook timed out after ${N8N_TIMEOUT_MS / 1000} seconds`);
      return json({ success: false }, 504);
    }
    // Name only: error messages can quote the request body or the webhook host.
    log.error(`request failed: ${errorName(err)}`);
    return json({ success: false }, 500);
  }
}
