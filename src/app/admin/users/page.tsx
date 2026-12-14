import { Role } from "@prisma/client";
import { requireAdminPage } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { AdminShell } from "@/components/admin/AdminShell";
import { UsersManagerClient } from "@/components/admin/UsersManagerClient";

export default async function AdminUsersPage() {
  const user = await requireAdminPage([Role.SUPER_ADMIN]);
  const users = await prisma.user.findMany({
    orderBy: { createdAt: "asc" },
    select: {
      id: true,
      email: true,
      name: true,
      role: true,
      isActive: true,
      createdAt: true,
    },
  });

  return (
    <AdminShell user={user}>
      <UsersManagerClient
        initialUsers={users.map((u) => ({
          ...u,
          createdAt: u.createdAt.toISOString(),
        }))}
        currentUserId={user.id}
      />
    </AdminShell>
  );
}
