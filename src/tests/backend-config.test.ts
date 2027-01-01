import { describe, expect, it } from "vitest";
import { contactMessageInputSchema } from "@/lib/schemas/portfolio";
import {
  getConfiguredAdminUserId,
  isSupabaseAdminConfigured,
  isSupabasePublicConfigured,
} from "@/lib/supabase/config";

describe("supabase configuration helpers", () => {
  it("reports unconfigured when env vars are missing", () => {
    const prevUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const prevPub = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
    const prevSec = process.env.SUPABASE_SECRET_KEY;
    const prevAdmin = process.env.ADMIN_USER_ID;

    delete process.env.NEXT_PUBLIC_SUPABASE_URL;
    delete process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
    delete process.env.SUPABASE_SECRET_KEY;
    delete process.env.ADMIN_USER_ID;

    expect(isSupabasePublicConfigured()).toBe(false);
    expect(isSupabaseAdminConfigured()).toBe(false);
    expect(getConfiguredAdminUserId()).toBeNull();

    process.env.NEXT_PUBLIC_SUPABASE_URL = prevUrl;
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY = prevPub;
    process.env.SUPABASE_SECRET_KEY = prevSec;
    process.env.ADMIN_USER_ID = prevAdmin;
  });
});

describe("contactMessageInputSchema", () => {
  it("rejects invalid email and short message", () => {
    const invalid = contactMessageInputSchema.safeParse({
      name: "Y",
      email: "not-an-email",
      message: "Hi",
      website: "",
    });
    expect(invalid.success).toBe(false);
  });

  it("rejects non-empty honeypot field", () => {
    const bot = contactMessageInputSchema.safeParse({
      name: "Bot User",
      email: "bot@example.com",
      message: "This is a valid length message from a bot.",
      website: "https://spam.example",
    });
    expect(bot.success).toBe(false);
  });

  it("accepts valid contact submission", () => {
    const valid = contactMessageInputSchema.safeParse({
      name: "Jane Recruiter",
      email: "jane@example.com",
      message: "Hello Yash, we would like to discuss an SDE II role.",
      website: "",
    });
    expect(valid.success).toBe(true);
  });
});
