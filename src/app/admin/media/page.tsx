import { AdminShell } from "@/components/admin/admin-shell";
import { MediaLinksManager } from "@/components/admin/media-links-manager";
import { getAdminDashboardData } from "@/lib/services/admin-service";
import { requireAdminSession } from "@/lib/supabase/auth";

export const dynamic = "force-dynamic";

export default async function AdminMediaPage() {
  const session = await requireAdminSession();
  const data = await getAdminDashboardData();
  const unreadCount = data.contactMessages.filter((m) => m.status === "unread").length;

  return (
    <AdminShell ownerEmail={session.email} unreadCount={unreadCount}>
      <h1 className="font-display mb-6 text-2xl font-semibold text-white">
        Résumé &amp; Social Links
      </h1>
      <MediaLinksManager resumes={data.resumeFiles} socialLinks={data.socialLinks} />
    </AdminShell>
  );
}
