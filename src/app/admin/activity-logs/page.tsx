import { Role } from "@prisma/client";
import { requireAdminPage } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { AdminShell } from "@/components/admin/AdminShell";

export default async function AdminActivityLogsPage() {
  const user = await requireAdminPage([Role.SUPER_ADMIN, Role.ADMIN]);
  const logs = await prisma.auditLog.findMany({
    orderBy: { createdAt: "desc" },
    take: 100,
    include: { user: { select: { name: true, email: true } } },
  });

  return (
    <AdminShell user={user}>
      <div className="space-y-6">
        <div className="border-b editorial-border pb-6">
          <h1 className="font-serif text-3xl sm:text-4xl font-medium text-forest">
            Activity Logs
          </h1>
          <p className="mt-1 text-sm text-muted">
            Audit trail of administrative authentication, publishing, and configuration
            actions.
          </p>
        </div>

        <div className="overflow-x-auto border editorial-border bg-ivory-soft">
          <table className="w-full text-left text-xs">
            <thead className="border-b editorial-border bg-ivory uppercase tracking-wider text-muted">
              <tr>
                <th className="px-4 py-3 font-medium">Timestamp</th>
                <th className="px-4 py-3 font-medium">User</th>
                <th className="px-4 py-3 font-medium">Action</th>
                <th className="px-4 py-3 font-medium">Entity</th>
                <th className="px-4 py-3 font-medium">Details</th>
                <th className="px-4 py-3 font-medium">IP</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-charcoal/10">
              {logs.map((log) => (
                <tr key={log.id}>
                  <td className="px-4 py-3 whitespace-nowrap text-muted">
                    {new Date(log.createdAt).toLocaleString()}
                  </td>
                  <td className="px-4 py-3 font-medium text-forest">
                    {log.user?.name || "System"}
                  </td>
                  <td className="px-4 py-3 font-mono text-[11px]">{log.action}</td>
                  <td className="px-4 py-3">
                    {log.entityType} {log.entityId ? `(${log.entityId.slice(0, 8)})` : ""}
                  </td>
                  <td className="px-4 py-3 text-charcoal/80 max-w-xs truncate">
                    {log.details || "—"}
                  </td>
                  <td className="px-4 py-3 text-muted">{log.ipAddress || "—"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </AdminShell>
  );
}
