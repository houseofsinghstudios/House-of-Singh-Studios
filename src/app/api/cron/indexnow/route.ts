import { timingSafeEqual } from "node:crypto";
import { indexNowRecentPosts, RECENT_POSTS_HOURS } from "@/lib/indexnow";

// The daily IndexNow run (vercel.json "crons", 14:30 UTC: 9:30 in Toronto in winter, 10:30 in summer;
// on Hobby, Vercel may start it any time within that hour). It submits every post whose publishedAt
// fell in the last RECENT_POSTS_HOURS, and /insights: a post skipped on publish because its date was
// still to come is submitted once the date arrives, and a publish the webhook missed is caught.
//
// Only Vercel's cron may call it: Vercel sends "Authorization: Bearer <CRON_SECRET>", compared in
// constant time. Without CRON_SECRET set, or with a wrong one, nothing runs (401). Otherwise it always
// answers 200, whatever Sanity or IndexNow do: their failures are logged by src/lib/indexnow.ts.
export const dynamic = "force-dynamic";

function authorized(header: string | null, secret: string | undefined): boolean {
  if (!secret || !header) return false;
  const expected = Buffer.from(`Bearer ${secret}`);
  const given = Buffer.from(header);
  return given.length === expected.length && timingSafeEqual(given, expected);
}

export async function GET(req: Request): Promise<Response> {
  if (!authorized(req.headers.get("authorization"), process.env.CRON_SECRET)) {
    console.warn(`[indexnow] daily run refused: ${process.env.CRON_SECRET ? "missing or wrong authorization" : "CRON_SECRET is not set"}`);
    return Response.json({ message: "Unauthorized" }, { status: 401 });
  }
  const { submitted } = await indexNowRecentPosts();
  return Response.json({ ok: true, windowHours: RECENT_POSTS_HOURS, submitted });
}
