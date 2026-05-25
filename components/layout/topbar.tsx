"use client";

import { Bell, LogOut, Menu, Search } from "lucide-react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { topSearchItems } from "@/lib/constants/navigation";
import { useAuthStore } from "@/features/auth/auth-store";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ThemeToggle } from "@/components/ui/theme-toggle";

export function Topbar({ isAdmin = false }: { isAdmin?: boolean }) {
  const router = useRouter();
  const logout = useAuthStore((state) => state.logout);
  const user = useAuthStore((state) => state.user);
  return (
    <header className="sticky top-0 z-20 border-b border-border bg-background/85 px-4 py-3 backdrop-blur lg:px-6">
      <div className="flex items-center gap-3">
        <Button className="h-10 w-10 bg-muted px-0 text-foreground lg:hidden" aria-label="Open navigation" onClick={() => toast.info("Use the desktop sidebar or project links to navigate")}>
          <Menu className="h-4 w-4" />
        </Button>
        <div className="relative min-w-0 flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input className="pl-9" placeholder={`Search ${topSearchItems[0]}, reports, projects...`} onKeyDown={(event) => {
            if (event.key === "Enter") toast.info("Search index is connected to the backend roadmap");
          }} />
        </div>
        <ThemeToggle />
        <Button className="h-10 w-10 bg-muted px-0 text-foreground" aria-label="Notifications" onClick={() => toast.info("No unread notifications")}>
          <Bell className="h-4 w-4" />
        </Button>
        <div className="hidden min-w-0 rounded-md border border-border px-3 py-2 text-right sm:block">
          <p className="truncate text-xs font-medium">{user?.full_name ?? user?.email ?? "Demo operator"}</p>
          <p className="text-[11px] text-muted-foreground">{isAdmin ? "Admin workspace" : "Workspace"}</p>
        </div>
        <Button
          className="h-10 w-10 bg-muted px-0 text-foreground"
          aria-label="Logout"
          onClick={() => {
            logout();
            router.push("/login");
          }}
        >
          <LogOut className="h-4 w-4" />
        </Button>
      </div>
    </header>
  );
}
