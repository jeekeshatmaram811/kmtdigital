import Link from "next/link";
import LogoutButton from "@/components/admin/LogoutButton";

const navItems = [
  { href: "/admin", label: "Dashboard" },
  { href: "/admin/products", label: "Products" },
  { href: "/admin/categories", label: "Categories" },
  { href: "/admin/orders", label: "Orders" },
  { href: "/admin/settings", label: "Settings" },
];

// On phones the sidebar becomes a bar across the top with a scrollable row of
// links; from md up it is the usual left sidebar.
export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-screen flex-col bg-background md:flex-row">
      <aside className="sticky top-0 z-40 shrink-0 border-b border-border bg-surface md:static md:w-56 md:border-b-0 md:border-r md:p-4">
        <div className="flex items-center justify-between gap-3 px-4 pt-3 md:mb-6 md:block md:px-2 md:pt-0">
          <div>
            <span className="text-lg font-bold text-foreground">KMT Digital</span>
            <p className="text-xs uppercase tracking-wide text-accent">Admin</p>
          </div>
          <div className="w-24 md:hidden">
            <LogoutButton />
          </div>
        </div>
        <nav className="flex gap-1 overflow-x-auto px-2 py-2 md:flex-col md:overflow-visible md:px-0 md:py-0">
          {navItems.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="shrink-0 rounded-md px-3 py-2 text-sm font-medium text-foreground transition hover:bg-surface-2 hover:text-accent"
            >
              {item.label}
            </Link>
          ))}
        </nav>
        <div className="mt-6 hidden border-t border-border pt-4 md:block">
          <LogoutButton />
        </div>
      </aside>
      <main className="min-w-0 flex-1">{children}</main>
    </div>
  );
}
