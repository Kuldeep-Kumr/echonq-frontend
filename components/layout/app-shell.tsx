"use client";

import type { ReactNode } from "react";
import { useEffect } from "react";
import { usePathname, useRouter } from "next/navigation";
import { useCurrentUser } from "@/features/auth/hooks";
import { useAuthStore } from "@/features/auth/auth-store";
import { PageSkeleton } from "@/components/states/loading-skeleton";
import { Sidebar } from "./sidebar";
import { Topbar } from "./topbar";

export function AppShell({ children, projectId = "demo-project" }: { children: ReactNode; projectId?: string }) {
  const router = useRouter();
  const pathname = usePathname();
  const token = useAuthStore((state) => state.token);
  const currentUser = useCurrentUser();
  const isAdminRoute = pathname.startsWith("/admin");

  useEffect(() => {
    if (!token) router.replace("/login");
  }, [isAdminRoute, router, token]);

  useEffect(() => {
    if (currentUser.isError) router.replace("/login");
  }, [currentUser.isError, isAdminRoute, router]);

  useEffect(() => {
    const user = currentUser.data;
    if (!user || !isAdminRoute) return;
    if (!user.is_super_admin && !user.admin_role) router.replace("/dashboard");
  }, [currentUser.data, isAdminRoute, router]);

  if (!token || currentUser.isLoading) {
    return (
      <div className="grid min-h-screen place-items-center px-4">
        <div className="w-full max-w-3xl">
          <PageSkeleton />
        </div>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen">
      <Sidebar projectId={projectId} isAdmin={isAdminRoute} />
      <div className="min-w-0 flex-1">
        <Topbar isAdmin={isAdminRoute} />
        <main className="mx-auto w-full max-w-[1500px] px-4 py-6 lg:px-8">{children}</main>
      </div>
    </div>
  );
}
