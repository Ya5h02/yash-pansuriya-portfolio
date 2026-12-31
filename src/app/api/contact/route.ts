import { NextResponse } from "next/server";
import { contactMessageInputSchema } from "@/lib/schemas/portfolio";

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

  // Durable storage is wired in Phase 4 (Supabase integration).
  // Never report success before durable persistence is active.
  if (!process.env.NEXT_PUBLIC_SUPABASE_URL || !process.env.SUPABASE_SECRET_KEY) {
    return NextResponse.json(
      {
        error:
          "Message storage is not configured yet. Please email yashpansuriya.dev@gmail.com directly.",
      },
      { status: 503 },
    );
  }

  return NextResponse.json(
    { error: "Database persistence will be enabled in Phase 4." },
    { status: 503 },
  );
}
