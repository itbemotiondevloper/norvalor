"use client";

import { useEffect } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  LayoutDashboard,
  FileEdit,
  Search,
  Inbox,
  LogOut,
  ExternalLink,
} from "lucide-react";
import { AdminAuthProvider, useAdminAuth } from "@/components/AdminAuthProvider";
import { cn } from "@/lib/utils";

const ADMIN_NAV = [
  { label: "Overview", href: "/admin", icon: LayoutDashboard },
  { label: "Website Content", href: "/admin/content", icon: FileEdit },
  { label: "SEO Manager", href: "/admin/seo", icon: Search },
  { label: "Enquiries", href: "/admin/enquiries", icon: Inbox },
];

function AdminShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { user, loading, configured, signOut } = useAdminAuth();

  const isLoginRoute = pathname === "/admin/login";

  useEffect(() => {
    if (!loading && !isLoginRoute && configured && !user) {
      router.replace("/admin/login");
    }
  }, [loading, isLoginRoute, configured, user, router]);

  if (isLoginRoute) {
    return <>{children}</>;
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-[#06090e] text-zinc-400 flex items-center justify-center font-mono text-xs">
        Loading Norvalor Admin...
      </div>
    );
  }

  if (configured && !user) {
    return null;
  }

  return (
    <div className="min-h-screen bg-[#06090e] text-white flex flex-col md:flex-row">
      {/* Sidebar */}
      <aside className="w-full md:w-64 shrink-0 bg-[#090e17] border-b md:border-b-0 md:border-r border-white/[0.08] p-5 flex flex-col justify-between">
        <div>
          <div className="flex items-center justify-between pb-5 border-b border-white/[0.08]">
            <Link href="/admin" className="font-logo text-xl font-extrabold italic text-brand-500">
              NORVALOR
            </Link>
            <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-brand-500/10 text-brand-400 border border-brand-500/20">
              ADMIN
            </span>
          </div>

          <nav className="mt-5 flex md:flex-col gap-1.5 overflow-x-auto">
            {ADMIN_NAV.map((item) => {
              const Icon = item.icon;
              const active =
                item.href === "/admin"
                  ? pathname === "/admin"
                  : pathname.startsWith(item.href);

              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={cn(
                    "flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl text-xs sm:text-sm font-medium transition-colors whitespace-nowrap",
                    active
                      ? "bg-brand-500 text-black font-semibold"
                      : "text-zinc-400 hover:text-white hover:bg-white/[0.04]"
                  )}
                >
                  <Icon className="size-4 shrink-0" />
                  <span>{item.label}</span>
                </Link>
              );
            })}
          </nav>
        </div>

        <div className="hidden md:flex flex-col gap-2 pt-5 border-t border-white/[0.08]">
          {!configured && (
            <div className="p-2.5 rounded-xl bg-amber-500/10 border border-amber-500/20 text-[11px] text-amber-300 font-mono">
              Demo Mode: Add Firebase keys in .env.local to persist edits.
            </div>
          )}

          <Link
            href="/"
            target="_blank"
            className="flex items-center justify-between px-3.5 py-2 rounded-xl text-xs font-mono text-zinc-400 hover:text-white bg-white/[0.03] border border-white/[0.06] transition-colors"
          >
            <span>View Live Site</span>
            <ExternalLink className="size-3.5" />
          </Link>

          {user && (
            <button
              onClick={async () => {
                await signOut();
                router.replace("/admin/login");
              }}
              className="flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-mono text-zinc-400 hover:text-red-400 hover:bg-red-500/10 transition-colors"
            >
              <LogOut className="size-3.5" />
              <span>Sign Out ({user.email})</span>
            </button>
          )}
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 p-6 md:p-10 max-w-6xl w-full mx-auto overflow-y-auto">
        {children}
      </main>
    </div>
  );
}

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <AdminAuthProvider>
      <AdminShell>{children}</AdminShell>
    </AdminAuthProvider>
  );
}
