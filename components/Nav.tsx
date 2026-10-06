"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import { LayoutDashboard, Users, FileText, Settings, Mail } from "lucide-react";

const links = [
  { href: "/", label: "Dashboard", icon: LayoutDashboard },
  { href: "/contacts", label: "Contacts", icon: Users },
  { href: "/compose", label: "Compose", icon: FileText },
  { href: "/settings", label: "Settings", icon: Settings },
];

export function Nav() {
  const pathname = usePathname();

  return (
    <aside className="w-56 border-r bg-card flex flex-col p-4 shrink-0">
      <div className="flex items-center gap-2 mb-8 px-2">
        <div className="h-9 w-9 rounded-lg bg-primary flex items-center justify-center">
          <Mail className="h-4 w-4 text-primary-foreground" />
        </div>
        <div>
          <p className="font-bold text-sm">Cold Email</p>
          <p className="text-xs text-muted-foreground">Outreach Tool</p>
        </div>
      </div>
      <nav className="space-y-1">
        {links.map(({ href, label, icon: Icon }) => (
          <Link
            key={href}
            href={href}
            className={cn(
              "flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium transition-colors",
              pathname === href
                ? "bg-primary text-primary-foreground"
                : "text-muted-foreground hover:bg-muted hover:text-foreground"
            )}
          >
            <Icon className="h-4 w-4" />
            {label}
          </Link>
        ))}
      </nav>
    </aside>
  );
}
