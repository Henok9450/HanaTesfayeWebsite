"use client";

import { useState } from "react";
import { UserPlus } from "lucide-react";

interface UserRow {
  id: string;
  email: string;
  name: string;
  role: string;
  isActive: boolean;
  createdAt: string;
}

export function UsersManagerClient({
  initialUsers,
  currentUserId,
}: {
  initialUsers: UserRow[];
  currentUserId: string;
}) {
  const [users, setUsers] = useState<UserRow[]>(initialUsers);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState("EDITOR");
  const [error, setError] = useState("");

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    const res = await fetch("/api/admin/users", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, email, password, role }),
    });
    const data = (await res.json().catch(() => null)) as {
      user?: UserRow;
      error?: string;
    } | null;
    if (!res.ok || !data?.user) {
      setError(data?.error || "Unable to create user.");
      return;
    }
    setUsers((prev) => [...prev, data.user!]);
    setName("");
    setEmail("");
    setPassword("");
  };

  const updateUser = async (id: string, patch: { role?: string; isActive?: boolean }) => {
    const res = await fetch(`/api/admin/users/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(patch),
    });
    if (res.ok) {
      const data = (await res.json()) as { user: UserRow };
      setUsers((prev) => prev.map((u) => (u.id === id ? { ...u, ...data.user } : u)));
    }
  };

  return (
    <div className="space-y-8">
      <div className="border-b editorial-border pb-6">
        <h1 className="font-serif text-3xl sm:text-4xl font-medium text-forest">
          Users &amp; Roles
        </h1>
        <p className="mt-1 text-sm text-muted">
          Manage Super Admin, Administrator, and Editor accounts with server-enforced RBAC.
        </p>
      </div>

      <form
        onSubmit={handleCreate}
        className="border editorial-border bg-ivory-soft p-6 space-y-4"
      >
        <h2 className="font-serif text-xl font-medium text-forest">Create Admin User</h2>
        {error && <p className="text-xs text-burgundy">{error}</p>}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-4">
          <input
            type="text"
            required
            placeholder="Full Name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="border border-charcoal/20 bg-ivory px-3 py-2 text-sm"
          />
          <input
            type="email"
            required
            placeholder="Email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="border border-charcoal/20 bg-ivory px-3 py-2 text-sm"
          />
          <input
            type="password"
            required
            minLength={10}
            placeholder="Password (10+ chars)"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="border border-charcoal/20 bg-ivory px-3 py-2 text-sm"
          />
          <select
            value={role}
            onChange={(e) => setRole(e.target.value)}
            className="border border-charcoal/20 bg-ivory px-3 py-2 text-sm"
          >
            <option value="EDITOR">Editor</option>
            <option value="ADMIN">Administrator</option>
            <option value="SUPER_ADMIN">Super Admin</option>
          </select>
        </div>
        <button
          type="submit"
          className="inline-flex items-center gap-2 bg-forest px-5 py-2.5 text-xs font-medium uppercase tracking-wider text-ivory hover:bg-forest-deep"
        >
          <UserPlus className="h-4 w-4 text-gold-light" />
          <span>Create Account</span>
        </button>
      </form>

      <div className="overflow-x-auto border editorial-border bg-ivory-soft">
        <table className="w-full text-left text-sm">
          <thead className="border-b editorial-border bg-ivory text-[11px] uppercase tracking-wider text-muted">
            <tr>
              <th className="px-4 py-3 font-medium">Name</th>
              <th className="px-4 py-3 font-medium">Email</th>
              <th className="px-4 py-3 font-medium">Role</th>
              <th className="px-4 py-3 font-medium">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-charcoal/10">
            {users.map((u) => {
              const isSelf = u.id === currentUserId;
              return (
                <tr key={u.id}>
                  <td className="px-4 py-3.5 font-medium text-forest">{u.name}</td>
                  <td className="px-4 py-3.5 text-xs text-muted">{u.email}</td>
                  <td className="px-4 py-3.5">
                    <select
                      disabled={isSelf}
                      value={u.role}
                      onChange={(e) => updateUser(u.id, { role: e.target.value })}
                      className="border border-charcoal/20 bg-ivory px-2 py-1 text-xs disabled:opacity-60"
                    >
                      <option value="EDITOR">Editor</option>
                      <option value="ADMIN">Administrator</option>
                      <option value="SUPER_ADMIN">Super Admin</option>
                    </select>
                  </td>
                  <td className="px-4 py-3.5">
                    <button
                      type="button"
                      disabled={isSelf}
                      onClick={() => updateUser(u.id, { isActive: !u.isActive })}
                      className={`border px-2.5 py-1 text-xs disabled:opacity-60 ${
                        u.isActive
                          ? "border-emerald-900/30 text-emerald-900"
                          : "border-burgundy/40 text-burgundy"
                      }`}
                    >
                      {u.isActive ? "Active" : "Suspended"}
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
