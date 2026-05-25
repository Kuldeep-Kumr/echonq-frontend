"use client";

import { useQuery } from "@tanstack/react-query";
import { endpoints } from "@/lib/api/endpoints";
import { useAuthStore } from "@/features/auth/auth-store";
import { demoDashboard, demoOrganization, demoPage, demoProject } from "@/features/demo/demo-data";

const demoMode = process.env.NEXT_PUBLIC_DEMO_MODE === "true";

function withDemo<T>(value: T, fallback: T): T {
  return demoMode ? fallback : value;
}

export function useProjects() {
  const token = useAuthStore((state) => state.token);
  const organizations = useOrganizations();
  return useQuery({
    queryKey: ["projects", organizations.data?.[0]?.id],
    enabled: demoMode || (Boolean(token) && Boolean(organizations.data?.[0]?.id)),
    queryFn: async () => {
      if (demoMode) return [demoProject];
      const organizationId = organizations.data?.[0]?.id;
      if (!organizationId) return [];
      return endpoints.projects.list(organizationId);
    },
  });
}

export function useOrganizations() {
  const token = useAuthStore((state) => state.token);
  return useQuery({
    queryKey: ["organizations"],
    enabled: demoMode || Boolean(token),
    queryFn: async () => withDemo(await endpoints.organizations.list(), [demoOrganization]),
  });
}

export function useProjectDashboard(projectId: string) {
  return useQuery({
    queryKey: ["project-dashboard", projectId],
    queryFn: async () => withDemo(await endpoints.projects.dashboard(projectId), demoDashboard),
  });
}

export function useProjectPage(projectId: string, page: "visibility" | "trust" | "reputation" | "recommendations" | "operations" | "onboarding") {
  return useQuery({
    queryKey: ["project-page", projectId, page],
    queryFn: async () => withDemo(await endpoints.projects[page](projectId), demoPage),
  });
}

export function useFeatureList(projectId: string, feature?: keyof typeof endpoints.feature, organizationId?: string) {
  return useQuery({
    queryKey: ["feature-list", projectId, feature, organizationId],
    enabled: demoMode || Boolean(feature && (feature !== "reports" || organizationId)),
    queryFn: async () => {
      if (demoMode) return demoPage.latest_recommendations as unknown[];
      if (!feature) return [];
      const fn = endpoints.feature[feature] as (id: string) => Promise<unknown[]>;
      return fn(feature === "reports" ? organizationId! : projectId);
    },
  });
}
