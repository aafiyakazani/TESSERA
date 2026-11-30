import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { SESSION_COOKIE, cookieOptions, createSession, throttled } from "@/lib/auth";
import { createGuest } from "@/lib/demo";
import { getUserOrNull } from "@/lib/session";

export const dynamic = "force-dynamic";

/**
 * "Try demo": creates a disposable guest account with sample data and signs the visitor in.
 * Not a shared login: every call makes a new account with a random password nobody is told.
 */
export async function POST(req: Request) {
  const current = await getUserOrNull();
  if (current?.isGuest) return NextResponse.json({ ok: true, redirect: "/dashboard" });
  if (current) return NextResponse.json({ error: "You are already signed in. Sign out first to try the demo." }, { status: 409 });

  const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "local";
  if (await throttled(`demo:${ip}`, 10, 60 * 60_000)) return NextResponse.json({ error: "You have started several demos already. Try again in a while, or create an account." }, { status: 429 });

  const r = await createGuest();
  if (!r.ok) {
    return NextResponse.json(
      { error: r.reason === "busy" ? "The demo is busy right now. Please try again in a few minutes." : "The demo is not available yet because the sample data has not been loaded on this site." },
      { status: 503 },
    );
  }
  const { token, expiresAt } = await createSession(r.userId, req.headers.get("user-agent") ?? "");
  (await cookies()).set(SESSION_COOKIE, token, cookieOptions(expiresAt));
  return NextResponse.json({ ok: true, redirect: "/dashboard" });
}
