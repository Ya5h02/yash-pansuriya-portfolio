import { AdminShell } from "@/components/admin/admin-shell";
import { InboxManager } from "@/components/admin/inbox-manager";
import { getAdminDashboardData } from "@/lib/services/admin-service";
import { requireAdminSession } from "@/lib/supabase/auth";

export const dynamic = "force-dynamic";

export default async function AdminContactMessagesPage() {
  const session = await requireAdminSession();
  const data = await getAdminDashboardData();
  const unreadCount = data.contactMessages.filter((m) => m.status === "unread").length;

  return (
    <AdminShell ownerEmail={session.email} unreadCount={unreadCount}>
      <h1 className="font-display mb-6 text-2xl font-semibold text-white">
        Contact Inbox
      </h1>
      <InboxManager messages={data.contactMessages} />
    </AdminShell>
  );
}
