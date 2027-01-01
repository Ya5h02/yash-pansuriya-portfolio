import { AdminShell } from "@/components/admin/admin-shell";
import { SettingsSeoEditor } from "@/components/admin/settings-seo-editor";
import { getAdminDashboardData } from "@/lib/services/admin-service";
import { requireAdminSession } from "@/lib/supabase/auth";

export const dynamic = "force-dynamic";

export default async function AdminSettingsPage() {
  const session = await requireAdminSession();
  const data = await getAdminDashboardData();
  const unreadCount = data.contactMessages.filter((m) => m.status === "unread").length;

  return (
    <AdminShell ownerEmail={session.email} unreadCount={unreadCount}>
      <h1 className="font-display mb-6 text-2xl font-semibold text-white">
        Website Settings &amp; SEO
      </h1>
      <SettingsSeoEditor
        websiteSettings={data.websiteSettings}
        seoSettings={data.seoSettings}
      />
    </AdminShell>
  );
}
