"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  LayoutDashboard,
  Files,
  Feather,
  BookOpen,
  FileText,
  Briefcase,
  FolderTree,
  Tags,
  Globe,
  Navigation,
  Image as ImageIcon,
  Home,
  CalendarClock,
  MessageSquare,
  Search,
  Users,
  History,
  Settings,
  ChevronDown,
  LogOut,
  Menu,
  X,
  ExternalLink,
} from "lucide-react";
import type { AdminUser } from "@/lib/auth";

interface NavGroup {
  label: string;
  items: { label: string; href: string; icon: React.ComponentType<{ className?: string }>; roles?: string[] }[];
}

const navGroups: NavGroup[] = [
  {
    label: "Dashboard",
    items: [{ label: "Overview", href: "/admin", icon: LayoutDashboard }],
  },
  {
    label: "Content",
    items: [
      { label: "All Content", href: "/admin/content", icon: Files },
      { label: "Perspectives", href: "/admin/perspectives", icon: Feather },
      { label: "Practical Notes", href: "/admin/practical-notes", icon: BookOpen },
      { label: "Articles", href: "/admin/articles", icon: FileText },
      { label: "Selected Experience", href: "/admin/portfolio", icon: Briefcase },
      { label: "Categories", href: "/admin/categories", icon: FolderTree },
      { label: "Tags", href: "/admin/tags", icon: Tags },
    ],
  },
  {
    label: "Website",
    items: [
      { label: "Pages", href: "/admin/pages", icon: Globe },
      { label: "Navigation", href: "/admin/navigation", icon: Navigation },
      { label: "Media Library", href: "/admin/media", icon: ImageIcon },
      { label: "Homepage Management", href: "/admin/homepage", icon: Home },
    ],
  },
  {
    label: "Client Management",
    items: [
      { label: "Consultations", href: "/admin/consultations", icon: CalendarClock },
      { label: "Contact Enquiries", href: "/admin/enquiries", icon: MessageSquare },
    ],
  },
  {
    label: "Optimization",
    items: [{ label: "SEO Settings", href: "/admin/seo", icon: Search }],
  },
  {
    label: "Administration",
    items: [
      { label: "Users & Roles", href: "/admin/users", icon: Users, roles: ["SUPER_ADMIN"] },
      { label: "Activity Logs", href: "/admin/activity-logs", icon: History, roles: ["SUPER_ADMIN", "ADMIN"] },
      { label: "General Settings", href: "/admin/settings", icon: Settings, roles: ["SUPER_ADMIN", "ADMIN"] },
    ],
  },
];

export function AdminShell({
  user,
  children,
}: {
  user: AdminUser;
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [collapsedGroups, setCollapsedGroups] = useState<Record<string, boolean>>({});

  const toggleGroup = (label: string) => {
    setCollapsedGroups((prev) => ({ ...prev, [label]: !prev[label] }));
  };

  const handleLogout = async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/admin/login");
    router.refresh();
  };

  const isActive = (href: string) => {
    if (href === "/admin") return pathname === "/admin";
    return pathname === href || pathname.startsWith(`${href}/`);
  };

  const renderNav = () => (
    <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-5" aria-label="Admin Sidebar">
      {navGroups.map((group) => {
        const visibleItems = group.items.filter(
          (item) => !item.roles || item.roles.includes(user.role)
        );
        if (visibleItems.length === 0) return null;
        const isCollapsed = collapsedGroups[group.label];

        return (
          <div key={group.label}>
            <button
              type="button"
              onClick={() => toggleGroup(group.label)}
              className="flex w-full items-center justify-between px-3 py-1.5 text-[10px] font-semibold uppercase tracking-[0.2em] text-gold-light/80 hover:text-gold-light"
            >
              <span>{group.label}</span>
              <ChevronDown
                className={`h-3 w-3 transition-transform ${isCollapsed ? "-rotate-90" : ""}`}
              />
            </button>
            {!isCollapsed && (
              <ul className="mt-1 space-y-0.5">
                {visibleItems.map((item) => {
                  const Icon = item.icon;
                  const active = isActive(item.href);
                  return (
                    <li key={item.href}>
                      <Link
                        href={item.href}
                        onClick={() => setMobileOpen(false)}
                        className={`flex items-center gap-3 px-3 py-2 text-xs font-medium tracking-wide transition-colors ${
                          active
                            ? "bg-gold/20 text-ivory border-l-2 border-gold"
                            : "text-ivory/75 hover:bg-ivory/5 hover:text-ivory"
                        }`}
                      >
                        <Icon className="h-4 w-4 shrink-0 text-gold-light" />
                        <span>{item.label}</span>
                      </Link>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>
        );
      })}
    </nav>
  );

  return (
    <div className="flex min-h-screen bg-ivory text-charcoal">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex lg:w-64 lg:flex-col lg:fixed lg:inset-y-0 bg-forest text-ivory border-r border-gold/20">
        <div className="flex items-center gap-3 border-b border-ivory/10 px-5 py-5">
          <span className="flex h-9 w-9 items-center justify-center border border-gold/40 font-serif text-base text-gold-light">
            HT
          </span>
          <div>
            <p className="font-serif text-lg font-medium leading-none text-ivory">
              Hana Tesfaye
            </p>
            <p className="mt-1 text-[10px] uppercase tracking-[0.18em] text-gold-light">
              CMS &amp; Admin
            </p>
          </div>
        </div>

        {renderNav()}

        <div className="border-t border-ivory/10 p-4 space-y-3">
          <div className="text-xs">
            <p className="font-medium text-ivory truncate">{user.name}</p>
            <p className="text-[11px] text-gold-light/80">{user.role.replace(/_/g, " ")}</p>
          </div>
          <div className="flex items-center gap-2">
            <Link
              href="/en"
              target="_blank"
              className="flex flex-1 items-center justify-center gap-1.5 border border-ivory/20 px-2.5 py-1.5 text-[11px] text-ivory/80 hover:border-gold hover:text-gold-light"
            >
              <ExternalLink className="h-3 w-3" />
              <span>Public Site</span>
            </Link>
            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center gap-1.5 border border-ivory/20 px-2.5 py-1.5 text-[11px] text-ivory/80 hover:border-burgundy hover:bg-burgundy/40 hover:text-ivory"
            >
              <LogOut className="h-3 w-3" />
              <span>Sign Out</span>
            </button>
          </div>
        </div>
      </aside>

      {/* Mobile Header + Drawer */}
      <div className="flex flex-1 flex-col lg:pl-64">
        <header className="sticky top-0 z-30 flex items-center justify-between border-b editorial-border bg-ivory-soft px-4 py-3 lg:hidden">
          <div className="flex items-center gap-2.5">
            <span className="flex h-8 w-8 items-center justify-center bg-forest font-serif text-sm text-ivory">
              HT
            </span>
            <span className="font-serif text-lg font-medium text-forest">
              CMS Admin
            </span>
          </div>
          <button
            type="button"
            onClick={() => setMobileOpen((v) => !v)}
            className="border border-charcoal/20 p-2 text-forest"
            aria-label="Toggle admin navigation"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </header>

        {mobileOpen && (
          <div className="fixed inset-0 z-40 flex lg:hidden">
            <div className="flex w-72 flex-col bg-forest text-ivory shadow-2xl">
              <div className="flex items-center justify-between border-b border-ivory/10 px-4 py-4">
                <span className="font-serif text-lg text-ivory">Navigation</span>
                <button
                  type="button"
                  onClick={() => setMobileOpen(false)}
                  className="p-1 text-ivory/80"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
              {renderNav()}
              <div className="border-t border-ivory/10 p-4">
                <button
                  type="button"
                  onClick={handleLogout}
                  className="flex w-full items-center justify-center gap-2 border border-ivory/20 py-2 text-xs text-ivory"
                >
                  <LogOut className="h-3.5 w-3.5" />
                  <span>Sign Out</span>
                </button>
              </div>
            </div>
            <div
              className="flex-1 bg-charcoal/50"
              onClick={() => setMobileOpen(false)}
            />
          </div>
        )}

        <main className="flex-1 p-5 sm:p-8 lg:p-10">{children}</main>
      </div>
    </div>
  );
}
