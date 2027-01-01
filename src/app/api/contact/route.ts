import { createHash } from "crypto";
import { NextResponse } from "next/server";
import { contactMessageInputSchema } from "@/lib/schemas/portfolio";
import { isSupabaseAdminConfigured } from "@/lib/supabase/config";
import { createSupabaseAdminClient } from "@/lib/supabase/server";

const RATE_LIMIT_WINDOW_MS = 15 * 60 * 1000; // 15 minutes
const RATE_LIMIT_MAX_REQUESTS = 5;

function getClientIpHash(request: Request): string {
  const forwardedFor = request.headers.get("x-forwarded-for");
  const realIp = request.headers.get("x-real-ip");
  const rawIp = forwardedFor?.split(",")[0]?.trim() || realIp || "unknown";
  return createHash("sha256").update(rawIp).digest("hex");
}

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid request payload." }, { status: 400 });
  }

  const parsed = contactMessageInputSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      {
        error:
          parsed.error.issues[0]?.message ?? "Please check your contact form inputs.",
      },
      { status: 400 },
    );
  }

  // Honeypot triggered: silently accept without persisting
  if (parsed.data.website && parsed.data.website.length > 0) {
    return NextResponse.json({ ok: true }, { status: 200 });
  }

  if (!isSupabaseAdminConfigured()) {
    return NextResponse.json(
      {
        error:
          "Message storage is not configured yet. Please email yashpansuriya.dev@gmail.com directly.",
      },
      { status: 503 },
    );
  }

  const ipHash = getClientIpHash(request);
  const supabase = createSupabaseAdminClient();
  const now = new Date();

  // Persistent rate limit check
  const { data: rateRecord, error: rateReadError } = await supabase
    .from("contact_rate_limits")
    .select("window_start, request_count")
    .eq("identifier_hash", ipHash)
    .maybeSingle();

  if (rateReadError) {
    return NextResponse.json(
      { error: "Unable to verify request rate limit. Please try again." },
      { status: 500 },
    );
  }

  if (rateRecord) {
    const windowStart = new Date(rateRecord.window_start as string);
    const elapsed = now.getTime() - windowStart.getTime();

    if (elapsed < RATE_LIMIT_WINDOW_MS) {
      if ((rateRecord.request_count as number) >= RATE_LIMIT_MAX_REQUESTS) {
        return NextResponse.json(
          {
            error:
              "Too many messages sent recently. Please wait a few minutes and try again.",
          },
          { status: 429 },
        );
      }

      await supabase
        .from("contact_rate_limits")
        .update({ request_count: (rateRecord.request_count as number) + 1 })
        .eq("identifier_hash", ipHash);
    } else {
      await supabase
        .from("contact_rate_limits")
        .update({ window_start: now.toISOString(), request_count: 1 })
        .eq("identifier_hash", ipHash);
    }
  } else {
    await supabase.from("contact_rate_limits").insert({
      identifier_hash: ipHash,
      window_start: now.toISOString(),
      request_count: 1,
    });
  }

  // Durable persistence in contact_messages
  const { error: insertError } = await supabase.from("contact_messages").insert({
    name: parsed.data.name,
    email: parsed.data.email,
    message: parsed.data.message,
    status: "unread",
    ip_hash: ipHash,
  });

  if (insertError) {
    return NextResponse.json(
      { error: "Unable to save your message right now. Please try again." },
      { status: 500 },
    );
  }

  return NextResponse.json({ ok: true }, { status: 201 });
}
