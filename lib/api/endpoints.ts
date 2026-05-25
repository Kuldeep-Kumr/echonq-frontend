import { request } from "./client";
import type { AuthTokens, BackgroundJob, CheckoutSession, DiscountOffer, JobType, ListEnvelope, Organization, PageAggregate, PlanPackage, Project, ProjectDashboard, Subscription, User } from "./types";

function itemsFrom<T>(payload: T[] | ListEnvelope<T>): T[] {
  return Array.isArray(payload) ? payload : payload.items;
}

export const endpoints = {
  auth: {
    login: (payload: { email: string; password: string }) =>
      request<AuthTokens>({ method: "POST", url: "/api/v1/auth/login", data: payload }),
    register: (payload: { email: string; password: string; full_name: string; organization_name?: string }) =>
      request<AuthTokens>({ method: "POST", url: "/api/v1/auth/register", data: payload }),
    me: () => request<{ user?: User } | User>({ method: "GET", url: "/api/v1/auth/me" }),
    forgotPassword: (payload: { email: string }) =>
      request<{ accepted: boolean }>({ method: "POST", url: "/api/v1/auth/forgot-password", data: payload }),
    resetPassword: (payload: { token: string; password: string }) =>
      request<{ updated: boolean }>({ method: "POST", url: "/api/v1/auth/reset-password", data: payload }),
  },
  organizations: {
    list: async () => itemsFrom(await request<Organization[] | ListEnvelope<Organization>>({ method: "GET", url: "/api/v1/organizations" })),
    create: (payload: { name: string; website_url?: string; industry?: string; size?: string; country?: string }) =>
      request<Organization>({ method: "POST", url: "/api/v1/organizations", data: payload }),
  },
  projects: {
    list: async (organizationId: string) =>
      itemsFrom(await request<Project[] | ListEnvelope<Project>>({ method: "GET", url: "/api/v1/projects", params: { organization_id: organizationId } })),
    create: (payload: { organization_id: string; name: string; slug?: string; description?: string; target_market?: string; primary_language?: string }) =>
      request<Project>({ method: "POST", url: "/api/v1/projects", data: payload }),
    get: (projectId: string) => request<Project>({ method: "GET", url: `/api/v1/projects/${projectId}` }),
    dashboard: (projectId: string) =>
      request<ProjectDashboard>({ method: "GET", url: `/api/v1/bff/projects/${projectId}/dashboard` }),
    visibility: (projectId: string) =>
      request<PageAggregate>({ method: "GET", url: `/api/v1/bff/projects/${projectId}/visibility-page` }),
    trust: (projectId: string) =>
      request<PageAggregate>({ method: "GET", url: `/api/v1/bff/projects/${projectId}/trust-page` }),
    reputation: (projectId: string) =>
      request<PageAggregate>({ method: "GET", url: `/api/v1/bff/projects/${projectId}/reputation-page` }),
    recommendations: (projectId: string) =>
      request<PageAggregate>({ method: "GET", url: `/api/v1/bff/projects/${projectId}/recommendations-page` }),
    operations: (projectId: string) =>
      request<PageAggregate>({ method: "GET", url: `/api/v1/bff/projects/${projectId}/operations-page` }),
    onboarding: (projectId: string) =>
      request<PageAggregate>({ method: "GET", url: `/api/v1/bff/projects/${projectId}/onboarding` }),
  },
  feature: {
    hallucinations: (projectId: string) =>
      itemsFromResponse(request<unknown[] | ListEnvelope<unknown>>({ method: "GET", url: `/api/v1/projects/${projectId}/hallucinations` })),
    citations: (projectId: string) =>
      itemsFromResponse(request<unknown[] | ListEnvelope<unknown>>({ method: "GET", url: `/api/v1/projects/${projectId}/citations` })),
    crawlerEvents: (projectId: string) =>
      request<unknown[]>({ method: "GET", url: `/api/v1/projects/${projectId}/crawler-events` }),
    agentProfiles: (projectId: string) =>
      request<unknown[]>({ method: "GET", url: `/api/v1/projects/${projectId}/agent-profiles` }),
    knowledgeFacts: (projectId: string) =>
      request<unknown[]>({ method: "GET", url: `/api/v1/projects/${projectId}/knowledge-facts` }),
    competitiveDashboard: (projectId: string) =>
      request<PageAggregate>({ method: "GET", url: `/api/v1/projects/${projectId}/competitive/dashboard` }),
    reports: (organizationId: string) =>
      request<unknown[]>({ method: "GET", url: `/api/v1/organizations/${organizationId}/reports` }),
  },
  jobs: {
    list: async (projectId: string) =>
      itemsFrom(await request<BackgroundJob[] | ListEnvelope<BackgroundJob>>({ method: "GET", url: "/api/v1/jobs", params: { project_id: projectId, page_size: 10 } })),
    create: (payload: { job_type: JobType; organization_id?: string; project_id: string; payload?: Record<string, unknown>; priority?: "low" | "normal" | "high" | "critical" }) =>
      request<{ job_id: string; status: string; scheduled_at: string }>({ method: "POST", url: "/api/v1/jobs", data: { ...payload, payload: payload.payload ?? { project_id: payload.project_id } } }),
    get: (jobId: string) => request<BackgroundJob>({ method: "GET", url: `/api/v1/jobs/${jobId}` }),
    process: (jobId: string) => request<{ job_id: string; status: string; output?: Record<string, unknown> | null; error_message?: string | null }>({ method: "POST", url: `/api/v1/jobs/${jobId}/process` }),
  },
  billing: {
    subscription: (organizationId: string) =>
      request<Subscription>({ method: "GET", url: `/api/v1/organizations/${organizationId}/subscription` }),
    checkout: (organizationId: string, plan: Subscription["plan"], whatsapp_notifications = false) =>
      request<CheckoutSession>({
        method: "POST",
        url: `/api/v1/organizations/${organizationId}/billing/checkout`,
        data: { plan, whatsapp_notifications },
        headers: { "Idempotency-Key": crypto.randomUUID() },
      }),
  },
  admin: {
    dashboard: () => request<PageAggregate>({ method: "GET", url: "/api/v1/admin/bff/dashboard" }),
    users: () => request<unknown[]>({ method: "GET", url: "/api/v1/admin/users" }),
    organizations: () => request<unknown[]>({ method: "GET", url: "/api/v1/admin/organizations" }),
    billing: () => request<unknown[]>({ method: "GET", url: "/api/v1/admin/billing/subscriptions" }),
    transactions: () => request<unknown[]>({ method: "GET", url: "/api/v1/admin/billing/transactions", params: { page_size: 20 } }),
    plans: () => request<PlanPackage[]>({ method: "GET", url: "/api/v1/monetization/plans", params: { public_only: false } }),
    savePlan: (payload: Record<string, unknown>) =>
      request<PlanPackage>({ method: "POST", url: "/api/v1/admin/monetization/plans", data: payload }),
    discounts: () => request<DiscountOffer[]>({ method: "GET", url: "/api/v1/admin/monetization/discounts" }),
    saveDiscount: (payload: Record<string, unknown>) =>
      request<DiscountOffer>({ method: "POST", url: "/api/v1/admin/monetization/discounts", data: payload }),
    stopDiscount: (offerId: string) =>
      request<DiscountOffer>({ method: "PATCH", url: `/api/v1/admin/monetization/discounts/${offerId}/deactivate` }),
    userBatches: () => request<Record<string, unknown>[]>({ method: "GET", url: "/api/v1/admin/monetization/user-batches" }),
    saveUserBatch: (payload: Record<string, unknown>) =>
      request<Record<string, unknown>>({ method: "POST", url: "/api/v1/admin/monetization/user-batches", data: payload }),
    searchDiscountTargets: (q: string) =>
      request<Record<string, unknown>[]>({ method: "GET", url: "/api/v1/admin/monetization/discount-targets/search", params: { q } }),
    jobs: () => request<unknown[]>({ method: "GET", url: "/api/v1/admin/jobs" }),
    system: () => request<PageAggregate>({ method: "GET", url: "/api/v1/admin/system/health" }),
    providers: () => request<unknown[]>({ method: "GET", url: "/api/v1/model-governance/providers" }),
    models: () => request<Record<string, unknown>[]>({ method: "GET", url: "/api/v1/model-governance/models" }),
    saveProvider: (payload: Record<string, unknown>) =>
      request<unknown>({ method: "POST", url: "/api/v1/admin/model-governance/providers", data: payload }),
    validateAndSaveModel: (payload: Record<string, unknown>) =>
      request<unknown>({ method: "POST", url: "/api/v1/admin/model-governance/models/validate-and-save", data: payload }),
    defaultModelRouting: () =>
      request<Record<string, unknown> | null>({ method: "GET", url: "/api/v1/admin/model-governance/default-model-routing" }),
    saveDefaultModelRouting: (payload: Record<string, unknown>) =>
      request<Record<string, unknown>>({ method: "PUT", url: "/api/v1/admin/model-governance/default-model-routing", data: payload }),
    providerConfigurations: (providerType?: string, environment?: string) =>
      request<Record<string, unknown>[]>({ method: "GET", url: "/api/v1/admin/provider-configurations", params: { ...(providerType ? { provider_type: providerType } : {}), ...(environment ? { environment } : {}) } }),
    saveProviderConfiguration: (payload: Record<string, unknown>) =>
      request<Record<string, unknown>>({ method: "POST", url: "/api/v1/admin/provider-configurations", data: payload }),
    deactivateProviderConfiguration: (providerType: string, providerKey: string, environment = "development") =>
      request<Record<string, unknown>>({ method: "POST", url: `/api/v1/admin/provider-configurations/${providerType}/${providerKey}/deactivate`, params: { environment } }),
    providerRouting: (providerType: string, environment = "development") =>
      request<Record<string, unknown>>({ method: "GET", url: `/api/v1/admin/provider-configurations/${providerType}/routing`, params: { environment } }),
    saveProviderRouting: (payload: Record<string, unknown>) =>
      request<Record<string, unknown>>({ method: "POST", url: "/api/v1/admin/provider-configurations/routing", data: payload }),
  },
};

async function itemsFromResponse<T>(promise: Promise<T[] | ListEnvelope<T>>): Promise<T[]> {
  return itemsFrom(await promise);
}
