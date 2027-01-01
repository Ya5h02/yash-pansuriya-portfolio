import {
  getConfiguredAdminUserId,
  isSupabasePublicConfigured,
} from "@/lib/supabase/config";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export interface AdminSession {
  userId: string;
  email: string | null;
}

/**
 * Verifies the active Supabase user against ADMIN_USER_ID.
 * Denies access by default when unconfigured or mismatched.
 */
export async function getAdminSession(): Promise<AdminSession | null> {
  const configuredAdminId = getConfiguredAdminUserId();
  if (!configuredAdminId || !isSupabasePublicConfigured()) {
    return null;
  }

  try {
    const supabase = await createSupabaseServerClient();
    const {
      data: { user },
      error,
    } = await supabase.auth.getUser();

    if (error || !user || user.id !== configuredAdminId) {
      return null;
    }

    return {
      userId: user.id,
      email: user.email ?? null,
    };
  } catch {
    return null;
  }
}

export async function requireAdminSession(): Promise<AdminSession> {
  const session = await getAdminSession();
  if (!session) {
    throw new Error("Unauthorized: owner session required.");
  }
  return session;
}
