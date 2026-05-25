"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ShieldCheck } from "lucide-react";
import { adminNav, projectNav } from "@/lib/constants/navigation";
import { cn } from "@/lib/utils/cn";

export function Sidebar({ projectId = "demo-project", isAdmin = true }: { projectId?: string; isAdmin?: boolean }) {
  const pathname = usePathname();
  const primaryNav = isAdmin ? adminNav : projectNav;
  return (
    <aside className="hidden w-72 shrink-0 border-r border-border bg-card/80 px-4 py-5 backdrop-blur lg:block">
      <Link href="/dashboard" className="flex items-center gap-3 px-2">
        <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary text-primary-foreground">
          <ShieldCheck className="h-5 w-5" />
        </span>
        <span>
          <span className="block text-sm font-semibold">EchoNQ</span>
          <span className="block text-xs text-muted-foreground">AI discoverability OS</span>
        </span>
      </Link>
      <nav className="mt-8 space-y-1">
        {primaryNav.map((item) => {
          const href = isAdmin ? item.href : item.href ? `/projects/${projectId}/${item.href}` : `/projects/${projectId}`;
          const active = pathname === href;
          const Icon = item.icon;
          return (
            <Link
              key={item.label}
              href={href}
              className={cn(
                "flex items-center gap-3 rounded-md px-3 py-2 text-sm text-muted-foreground transition hover:bg-muted hover:text-foreground",
                active && "bg-muted text-foreground",
              )}
            >
              <Icon className="h-4 w-4" />
              {item.label}
            </Link>
          );
        })}
      </nav>
    </aside>
  );
}
