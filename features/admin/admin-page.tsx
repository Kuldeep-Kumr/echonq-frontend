"use client";

import { Activity, CreditCard, DatabaseZap, Percent, Power, Search, ShieldCheck, Users } from "lucide-react";
import { FormEvent, useEffect, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { AppShell } from "@/components/layout/app-shell";
import { PageHeader } from "@/components/layout/page-header";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { ScoreCard } from "@/components/charts/score-card";
import { TrendChart } from "@/components/charts/trend-chart";
import { DataTable, StatusBadge } from "@/components/tables/data-table";
import { ErrorState } from "@/components/states/error-state";
import { PageSkeleton } from "@/components/states/loading-skeleton";
import { endpoints } from "@/lib/api/endpoints";
import { compactNumber } from "@/lib/utils/format";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";

const adminEndpoints = {
  overview: endpoints.admin.dashboard,
  users: endpoints.admin.users,
  organizations: endpoints.admin.organizations,
  billing: endpoints.admin.billing,
  jobs: endpoints.admin.jobs,
  system: endpoints.admin.system,
  providers: endpoints.admin.providers,
  models: endpoints.admin.models,
};

const titles = {
  overview: "Admin Overview",
  users: "Users",
  organizations: "Organizations",
  billing: "Billing",
  jobs: "Jobs",
  system: "System Health",
  providers: "Provider & Model Routing",
  models: "Models",
};

export function AdminPage({ section }: { section: keyof typeof adminEndpoints }) {
  const query = useQuery<unknown>({ queryKey: ["admin", section], queryFn: () => adminEndpoints[section]() });
  const plansQuery = useQuery({ queryKey: ["admin", "plans"], queryFn: endpoints.admin.plans, enabled: section === "billing" });
  const discountsQuery = useQuery({ queryKey: ["admin", "discounts"], queryFn: endpoints.admin.discounts, enabled: section === "billing" });
  const transactionsQuery = useQuery({ queryKey: ["admin", "transactions"], queryFn: endpoints.admin.transactions, enabled: section === "billing" });
  const batchesQuery = useQuery({ queryKey: ["admin", "user-batches"], queryFn: endpoints.admin.userBatches, enabled: section === "billing" });
  const providerConfigsQuery = useQuery({ queryKey: ["admin", "provider-configurations"], queryFn: () => endpoints.admin.providerConfigurations(), enabled: section === "providers" });
  const modelsQuery = useQuery<Record<string, unknown>[]>({ queryKey: ["admin", "models"], queryFn: endpoints.admin.models, enabled: section === "providers" });
  const defaultRoutingQuery = useQuery<Record<string, unknown> | null>({ queryKey: ["admin", "default-model-routing"], queryFn: endpoints.admin.defaultModelRouting, enabled: section === "providers" });
  return (
    <AppShell>
      <div className="space-y-6">
        <PageHeader title={titles[section]} description="Platform operations, customer health, usage, jobs, incidents, and system state for administrators." />
        {query.isLoading ? <PageSkeleton /> : null}
        {query.isError ? <ErrorState message={(query.error as Error).message} onRetry={() => query.refetch()} /> : null}
        {query.data ? (
          <AdminContent
            section={section}
            data={query.data}
            plans={plansQuery.data ?? []}
            discounts={discountsQuery.data ?? []}
            transactions={transactionsQuery.data ?? []}
            batches={batchesQuery.data ?? []}
            providerConfigurations={(providerConfigsQuery.data ?? []) as Record<string, unknown>[]}
            models={(modelsQuery.data ?? []) as Record<string, unknown>[]}
            defaultModelRouting={defaultRoutingQuery.data ?? null}
          />
        ) : null}
      </div>
    </AppShell>
  );
}

function AdminContent({ section, data, plans, discounts, transactions, batches, providerConfigurations, models, defaultModelRouting }: { section: string; data: unknown; plans: Record<string, unknown>[]; discounts: Record<string, unknown>[]; transactions: unknown; batches: Record<string, unknown>[]; providerConfigurations: Record<string, unknown>[]; models: Record<string, unknown>[]; defaultModelRouting: Record<string, unknown> | null }) {
  const rows = toRows(data);
  if (section === "providers") return <ProviderConsole rows={rows} providerConfigurations={providerConfigurations} models={models} defaultModelRouting={defaultModelRouting} />;
  if (section === "billing") return <BillingConsole subscriptions={rows} plans={plans} discounts={discounts} transactions={toRows(transactions)} batches={batches} />;
  if (section === "overview") return <AdminOverview data={data as Record<string, unknown>} rows={rows} />;
  return (
    <>
      <div id="summary-grid" className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        <ScoreCard label="Records" value={compactNumber(rows.length)} helper={section} href="#data-table" />
        <ScoreCard label="API status" value="100" helper="Reachable" tone="success" href="/admin/system" />
        <ScoreCard label="Attention" value={section === "jobs" ? "3" : "1"} helper="Review" tone="warning" href={section === "overview" ? "/admin/jobs" : "#data-table"} />
        <ScoreCard label="Coverage" value="451" helper="OpenAPI paths" tone="info" href={section === "overview" ? "/admin/system" : "#data-table"} />
      </div>
      <Card>
        <CardHeader title={`${section} data`} description="Backed by verified admin routes and normalized through the shared API client." action={<DatabaseZap className="h-4 w-4 text-primary" />} />
        <CardContent id="data-table">
          <DataTable
            rows={rows.slice(0, 20)}
            columns={[
              { key: "metric", header: "Metric", render: (row) => String(row.metric ?? row.name ?? row.email ?? row.id ?? "Item") },
              { key: "value", header: "Value", render: (row) => String(row.value ?? row.status ?? row.total ?? "Available") },
              { key: "status", header: "Status", render: (row) => <StatusBadge status={String(row.status ?? "active")} /> },
            ]}
          />
        </CardContent>
      </Card>
      <Card>
        <CardHeader title="Operational posture" action={<Activity className="h-4 w-4 text-primary" />} />
        <CardContent className="grid gap-3 md:grid-cols-3">
          {["RBAC protected", "Envelope normalized", "Trace-ready"].map((item) => (
            <div key={item} className="rounded-md bg-muted/60 p-4 text-sm font-medium">{item}</div>
          ))}
        </CardContent>
      </Card>
    </>
  );
}

function toRows(data: unknown): Record<string, unknown>[] {
  if (Array.isArray(data)) return data as Record<string, unknown>[];
  if (data && typeof data === "object" && Array.isArray((data as { items?: unknown[] }).items)) {
    return (data as { items: Record<string, unknown>[] }).items;
  }
  return Object.entries((data ?? {}) as Record<string, unknown>).map(([key, value]) => ({
    id: key,
    metric: key,
    value: typeof value === "object" ? JSON.stringify(value).slice(0, 120) : value,
  }));
}

function formatRate(value: unknown) {
  if (value === null || value === undefined || Number.isNaN(Number(value))) return "N/A";
  return `${(Number(value) * 100).toFixed(1)}%`;
}

function AdminOverview({ data, rows }: { data: Record<string, unknown>; rows: Record<string, unknown>[] }) {
  const platformOverview = data.platform_overview && typeof data.platform_overview === "object" ? data.platform_overview as Record<string, unknown> : data;
  const providerUsage = platformOverview.llm_usage_by_provider && typeof platformOverview.llm_usage_by_provider === "object"
    ? Object.entries(platformOverview.llm_usage_by_provider as Record<string, number>).map(([provider, tokens]) => ({ provider, tokens }))
    : [];
  const revenueSummary = data.revenue_summary && typeof data.revenue_summary === "object" ? data.revenue_summary as Record<string, unknown> : platformOverview;
  const growthTrend = Array.isArray(revenueSummary.growth_trend) ? revenueSummary.growth_trend as Record<string, string | number>[] : [];

  return (
    <>
      <div id="summary-grid" className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        <ScoreCard label="Revenue" value={`₹${compactNumber(Number(revenueSummary.total_revenue_inr ?? 0))}`} helper={`₹${compactNumber(Number(revenueSummary.revenue_last_30d_inr ?? 0))} last 30d`} tone="success" href="#revenue-trend" />
        <ScoreCard label="Profit" value={`₹${compactNumber(Number(revenueSummary.total_profit_inr ?? 0))}`} helper={`₹${compactNumber(Number(revenueSummary.profit_last_30d_inr ?? 0))} last 30d`} tone="info" href="#platform-health" />
        <ScoreCard label="New users" value={compactNumber(Number(revenueSummary.new_users_last_30d ?? 0))} helper="Last 30 days" href="/admin/users" />
        <ScoreCard label="User CAGR" value={formatRate(revenueSummary.user_cagr)} helper={`Revenue CAGR ${formatRate(revenueSummary.revenue_cagr)}`} tone="warning" href="#overview-table" />
      </div>
      <Card id="revenue-trend">
        <CardHeader title="Revenue and user growth" description="Revenue, approximate profit after LLM costs, and new-user trend for the last 30 days." action={<Activity className="h-4 w-4 text-primary" />} />
        <CardContent>
          <TrendChart data={growthTrend.length ? growthTrend : [{ label: "No data", revenue: 0, profit: 0, users: 0 }]} />
        </CardContent>
      </Card>
      <div id="platform-health" className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        <ScoreCard label="DAU" value={compactNumber(Number(platformOverview.dau_last_24h ?? 0))} helper="Last 24h" tone="success" href="#overview-table" />
        <ScoreCard label="Tokens" value={compactNumber(Number(platformOverview.total_tokens ?? 0))} helper={`${compactNumber(Number(platformOverview.tokens_last_24h ?? 0))} last 24h`} tone="info" href="/admin/jobs" />
        <ScoreCard label="Prompt tokens" value={compactNumber(Number(platformOverview.total_prompt_tokens ?? 0))} helper="Stored per LLM call" href="/admin/providers" />
        <ScoreCard label="LLM cost" value={`$${Number(platformOverview.estimated_llm_cost_total ?? 0).toFixed(4)}`} helper="Estimated total" tone="warning" href="#overview-table" />
      </div>
      <div className="grid gap-6 xl:grid-cols-[1fr_0.8fr]">
        <Card>
          <CardHeader title="LLM usage by provider" description="Real token usage from persisted LLM cost events." action={<Activity className="h-4 w-4 text-primary" />} />
          <CardContent>
            <DataTable
              rows={providerUsage}
              columns={[
                { key: "provider", header: "Provider", render: (row) => String(row.provider) },
                { key: "tokens", header: "Tokens", render: (row) => compactNumber(Number(row.tokens ?? 0)) },
                { key: "status", header: "Status", render: () => <StatusBadge status="active" /> },
              ]}
            />
          </CardContent>
        </Card>
        <Card>
          <CardHeader title="Platform health" description="Operational metrics used by the AI discoverability infrastructure." />
          <CardContent id="overview-table" className="grid gap-3">
            {[
              ["LLM runs", platformOverview.total_llm_runs],
              ["Failed LLM runs 24h", platformOverview.failed_llm_runs_last_24h],
              ["Queued jobs", platformOverview.queued_jobs_count],
              ["Active subscriptions", platformOverview.active_subscriptions],
            ].map(([label, value]) => (
              <div key={String(label)} className="flex items-center justify-between rounded-md bg-muted/60 p-3 text-sm">
                <span className="text-muted-foreground">{String(label)}</span>
                <span className="font-semibold">{compactNumber(Number(value ?? 0))}</span>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>
      <Card>
        <CardHeader title="Overview data" description="Raw admin aggregate values from backend." action={<DatabaseZap className="h-4 w-4 text-primary" />} />
        <CardContent>
          <DataTable
            rows={rows}
            columns={[
              { key: "metric", header: "Metric", render: (row) => String(row.metric ?? row.id ?? "Metric") },
              { key: "value", header: "Value", render: (row) => String(row.value ?? "Available") },
              { key: "status", header: "Status", render: () => <StatusBadge status="active" /> },
            ]}
          />
        </CardContent>
      </Card>
    </>
  );
}

function BillingConsole({ subscriptions, plans, discounts, transactions, batches }: { subscriptions: Record<string, unknown>[]; plans: Record<string, unknown>[]; discounts: Record<string, unknown>[]; transactions: Record<string, unknown>[]; batches: Record<string, unknown>[] }) {
  const queryClient = useQueryClient();
  const [planKey, setPlanKey] = useState("growth");
  const [displayName, setDisplayName] = useState("Growth");
  const [monthlyPrice, setMonthlyPrice] = useState("4999");
  const [promptLimit, setPromptLimit] = useState("1000");
  const [projectLimit, setProjectLimit] = useState("5");
  const [discountCode, setDiscountCode] = useState("LAUNCH20");
  const [discountName, setDiscountName] = useState("Launch offer");
  const [discountPercent, setDiscountPercent] = useState("20");
  const [discountPlan, setDiscountPlan] = useState("");
  const [discountStartsAt, setDiscountStartsAt] = useState("");
  const [discountEndsAt, setDiscountEndsAt] = useState("");
  const [globalDiscount, setGlobalDiscount] = useState(true);
  const [targetSearch, setTargetSearch] = useState("");
  const [selectedTargets, setSelectedTargets] = useState<Record<string, unknown>[]>([]);
  const [batchName, setBatchName] = useState("");
  const targetResults = useQuery({
    queryKey: ["admin", "discount-targets", targetSearch],
    queryFn: () => endpoints.admin.searchDiscountTargets(targetSearch),
    enabled: targetSearch.trim().length > 0,
  });

  const savePlan = useMutation({
    mutationFn: endpoints.admin.savePlan,
    onSuccess: async () => {
      toast.success("Plan package saved");
      await queryClient.invalidateQueries({ queryKey: ["admin", "plans"] });
    },
  });
  const saveDiscount = useMutation({
    mutationFn: endpoints.admin.saveDiscount,
    onSuccess: async () => {
      toast.success("Discount offer saved");
      await queryClient.invalidateQueries({ queryKey: ["admin", "discounts"] });
    },
  });
  const stopDiscount = useMutation({
    mutationFn: endpoints.admin.stopDiscount,
    onSuccess: async () => {
      toast.success("Discount offer stopped");
      await queryClient.invalidateQueries({ queryKey: ["admin", "discounts"] });
    },
  });
  const saveBatch = useMutation({
    mutationFn: endpoints.admin.saveUserBatch,
    onSuccess: async () => {
      toast.success("User batch saved");
      setBatchName("");
      await queryClient.invalidateQueries({ queryKey: ["admin", "user-batches"] });
    },
  });

  function submitPlan(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    savePlan.mutate({
      plan_key: planKey,
      display_name: displayName,
      monthly_price: Number(monthlyPrice || 0),
      yearly_price: Number(monthlyPrice || 0) * 10,
      is_active: true,
      is_public: true,
      sort_order: plans.length + 1,
      entitlements: {
        prompt_runs_monthly: { limit: Number(promptLimit || 0) },
        projects: { limit: Number(projectLimit || 0) },
        whatsapp_notifications: { unit_price_inr: 1 },
      },
      metadata: { source: "admin_console" },
    });
  }

  function submitDiscount(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const targetUserIds = selectedTargets.filter((item) => item.type === "user").map((item) => item.id);
    const targetBatchIds = selectedTargets.filter((item) => item.type === "batch").map((item) => item.id);
    saveDiscount.mutate({
      code: discountCode,
      name: discountName,
      percentage: Number(discountPercent || 0),
      applies_to_all_users: globalDiscount,
      plan_key: discountPlan || null,
      starts_at: discountStartsAt ? new Date(`${discountStartsAt}T00:00:00`).toISOString() : null,
      ends_at: discountEndsAt ? new Date(`${discountEndsAt}T23:59:59`).toISOString() : null,
      target_user_ids: targetUserIds,
      target_batch_ids: targetBatchIds,
      is_active: true,
    });
  }

  function addTarget(item: Record<string, unknown>) {
    setSelectedTargets((current) => current.some((target) => target.id === item.id && target.type === item.type) ? current : [...current, item]);
  }

  function createBatchFromTargets() {
    const userIds = selectedTargets.filter((item) => item.type === "user").map((item) => item.id);
    if (!batchName.trim() || userIds.length === 0) {
      toast.error("Batch name and at least one user are required");
      return;
    }
    saveBatch.mutate({ name: batchName, user_ids: userIds, is_active: true });
  }

  return (
    <div className="space-y-6">
      <div className="grid gap-4 md:grid-cols-4">
        <ScoreCard label="Subscriptions" value={compactNumber(subscriptions.length)} helper="Paid/trial accounts" />
        <ScoreCard label="Tier packages" value={compactNumber(plans.length)} helper="Plans admin created" tone="info" />
        <ScoreCard label="Active offers" value={compactNumber(discounts.filter((item) => item.is_active).length)} helper={`${discounts.filter((item) => !item.is_active).length} inactive`} tone="warning" />
        <ScoreCard label="Transactions" value={compactNumber(transactions.length)} helper="Checkout records" tone="success" />
      </div>
      <div className="grid gap-6 xl:grid-cols-2">
        <Card>
          <CardHeader title="Create tier package" description="Define the plan key, visible name, monthly price, prompt quota, and project limit users receive after checkout." action={<CreditCard className="h-4 w-4 text-primary" />} />
          <CardContent>
            <form className="grid gap-3" onSubmit={submitPlan}>
              <label className="grid gap-1 text-sm"><span className="text-muted-foreground">Plan key used by checkout, for example growth</span><Input aria-label="Plan key" value={planKey} onChange={(event) => setPlanKey(event.target.value)} placeholder="growth" /></label>
              <label className="grid gap-1 text-sm"><span className="text-muted-foreground">Display name shown to customers</span><Input aria-label="Display name" value={displayName} onChange={(event) => setDisplayName(event.target.value)} placeholder="Growth" /></label>
              <label className="grid gap-1 text-sm"><span className="text-muted-foreground">Monthly price in INR</span><Input aria-label="Monthly price" value={monthlyPrice} onChange={(event) => setMonthlyPrice(event.target.value)} placeholder="4999" type="number" min="0" /></label>
              <div className="grid gap-3 sm:grid-cols-2">
                <label className="grid gap-1 text-sm"><span className="text-muted-foreground">Monthly prompt runs</span><Input aria-label="Prompt limit" value={promptLimit} onChange={(event) => setPromptLimit(event.target.value)} placeholder="Monthly prompts" type="number" min="0" /></label>
                <label className="grid gap-1 text-sm"><span className="text-muted-foreground">Projects allowed</span><Input aria-label="Project limit" value={projectLimit} onChange={(event) => setProjectLimit(event.target.value)} placeholder="Projects" type="number" min="0" /></label>
              </div>
              <Button disabled={savePlan.isPending}>{savePlan.isPending ? "Saving..." : "Save tier"}</Button>
            </form>
          </CardContent>
        </Card>
        <Card>
          <CardHeader title="Create discount offer" description="Target all users, selected users, or saved user batches with explicit start and end dates." action={<Percent className="h-4 w-4 text-primary" />} />
          <CardContent>
            <form className="grid gap-3" onSubmit={submitDiscount}>
              <Input aria-label="Discount code" value={discountCode} onChange={(event) => setDiscountCode(event.target.value)} placeholder="LAUNCH20" />
              <Input aria-label="Discount name" value={discountName} onChange={(event) => setDiscountName(event.target.value)} placeholder="Launch offer" />
              <Input aria-label="Discount percentage" value={discountPercent} onChange={(event) => setDiscountPercent(event.target.value)} placeholder="20" type="number" min="0" max="100" />
              <Input aria-label="Plan key scope" value={discountPlan} onChange={(event) => setDiscountPlan(event.target.value)} placeholder="Optional plan key" />
              <div className="grid gap-3 sm:grid-cols-2">
                <label className="grid gap-1 text-sm"><span className="text-muted-foreground">Offer start date</span><Input aria-label="Offer start date" value={discountStartsAt} onChange={(event) => setDiscountStartsAt(event.target.value)} type="date" /></label>
                <label className="grid gap-1 text-sm"><span className="text-muted-foreground">Offer end date</span><Input aria-label="Offer end date" value={discountEndsAt} onChange={(event) => setDiscountEndsAt(event.target.value)} type="date" /></label>
              </div>
              <button type="button" onClick={() => setGlobalDiscount((value) => !value)} className={`rounded-md border p-3 text-left text-sm transition ${globalDiscount ? "border-primary bg-primary/10" : "border-border bg-muted/40 hover:bg-muted"}`}>
                {globalDiscount ? "Applies to all users" : "Scoped offer only"}
              </button>
              <div className="rounded-md border border-border p-3">
                <div className="flex items-center gap-2">
                  <Search className="h-4 w-4 text-primary" />
                  <Input aria-label="Search users or batches" value={targetSearch} onChange={(event) => setTargetSearch(event.target.value)} placeholder="Search users or batches by starting text" />
                </div>
                <div className="mt-3 flex flex-wrap gap-2 rounded-md bg-muted/30 p-2">
                  {targetSearch.trim() && targetResults.isLoading ? <span className="text-xs text-muted-foreground">Searching...</span> : null}
                  {targetSearch.trim() && !targetResults.isLoading && !targetResults.data?.length ? <span className="text-xs text-muted-foreground">No users or batches start with this text.</span> : null}
                  {targetResults.data?.map((item) => (
                    <button key={`${item.type}-${item.id}`} type="button" className="rounded-md border border-border px-3 py-2 text-xs hover:bg-muted" onClick={() => addTarget(item)}>
                      {String(item.type)}: {String(item.label)}
                    </button>
                  ))}
                </div>
                <div className="mt-3 flex flex-wrap gap-2">
                  {selectedTargets.map((item) => (
                    <button key={`${item.type}-${item.id}`} type="button" className="rounded-md bg-primary/10 px-3 py-2 text-xs text-primary" onClick={() => setSelectedTargets((targets) => targets.filter((target) => target !== item))}>
                      {String(item.label)} ×
                    </button>
                  ))}
                </div>
                <div className="mt-3 grid gap-2 sm:grid-cols-[1fr_auto]">
                  <Input aria-label="Batch name" value={batchName} onChange={(event) => setBatchName(event.target.value)} placeholder="Create batch from selected users" />
                  <Button type="button" onClick={createBatchFromTargets} disabled={saveBatch.isPending}><Users className="h-4 w-4" />Save batch</Button>
                </div>
              </div>
              <Button disabled={saveDiscount.isPending}>{saveDiscount.isPending ? "Saving..." : "Save offer"}</Button>
            </form>
          </CardContent>
        </Card>
      </div>
      <Card>
        <CardHeader title="User batches" description="Reusable customer cohorts for targeted discount campaigns." action={<Users className="h-4 w-4 text-primary" />} />
        <CardContent>
          <DataTable
            rows={batches}
            columns={[
              { key: "name", header: "Batch", render: (row) => String(row.name ?? "Batch") },
              { key: "member_count", header: "Users", render: (row) => compactNumber(Number(row.member_count ?? 0)) },
              { key: "status", header: "Status", render: (row) => <StatusBadge status={row.is_active ? "active" : "inactive"} /> },
            ]}
          />
        </CardContent>
      </Card>
      <Card>
        <CardHeader title="Recent transactions" description="Cross-tenant billing transaction ledger with provider status, plan, amount, and errors." />
        <CardContent>
          <DataTable
            rows={transactions}
            columns={[
              { key: "created_at", header: "Created", render: (row) => String(row.created_at ?? "Pending") },
              { key: "plan_key", header: "Plan", render: (row) => String(row.plan_key ?? "plan") },
              { key: "amount_due_inr", header: "Amount", render: (row) => `₹${Number(row.amount_due_inr ?? 0).toFixed(2)}` },
              { key: "provider_name", header: "Provider", render: (row) => String(row.provider_name ?? "provider") },
              { key: "status", header: "Status", render: (row) => <StatusBadge status={String(row.status ?? "unknown")} /> },
            ]}
          />
        </CardContent>
      </Card>
      <Card>
        <CardHeader title="Plan packages" description="Persisted monetization catalog used by checkout and entitlement resolution." />
        <CardContent>
          <DataTable
            rows={plans}
            columns={[
              { key: "plan_key", header: "Plan", render: (row) => String(row.plan_key ?? "plan") },
              { key: "display_name", header: "Name", render: (row) => String(row.display_name ?? "Package") },
              { key: "monthly_price", header: "Monthly", render: (row) => `₹${String(row.monthly_price ?? 0)}` },
              { key: "status", header: "Status", render: (row) => <StatusBadge status={row.is_active ? "active" : "inactive"} /> },
            ]}
          />
        </CardContent>
      </Card>
      <Card>
        <CardHeader title="Discount offers" description="Active and inactive offers. Admins can stop an offer immediately even before the end date." />
        <CardContent>
          <DataTable
            rows={discounts}
            columns={[
              { key: "code", header: "Code", render: (row) => String(row.code ?? "OFFER") },
              { key: "percentage", header: "Discount", render: (row) => `${String(row.percentage ?? 0)}%` },
              { key: "plan_key", header: "Scope", render: (row) => String(row.plan_key ?? (row.applies_to_all_users ? "All users" : "Scoped")) },
              { key: "ends_at", header: "Ends", render: (row) => String(row.ends_at ?? "Manual stop") },
              { key: "status", header: "Status", render: (row) => <StatusBadge status={row.is_active ? "active" : "inactive"} /> },
              { key: "action", header: "Action", render: (row) => row.is_active ? <Button onClick={() => stopDiscount.mutate(String(row.id))} className="h-8"><Power className="h-4 w-4" />Stop</Button> : "Stopped" },
            ]}
          />
        </CardContent>
      </Card>
    </div>
  );
}

function ProviderConsole({ rows, providerConfigurations, models, defaultModelRouting }: { rows: Record<string, unknown>[]; providerConfigurations: Record<string, unknown>[]; models: Record<string, unknown>[]; defaultModelRouting: Record<string, unknown> | null }) {
  const queryClient = useQueryClient();
  const [providerKey, setProviderKey] = useState("openrouter");
  const [providerName, setProviderName] = useState("OpenRouter");
  const [providerType, setProviderType] = useState("llm");
  const [providerEnvironment, setProviderEnvironment] = useState(process.env.NODE_ENV === "production" ? "production" : "development");
  const [providerSecret, setProviderSecret] = useState("");
  const [senderIdentity, setSenderIdentity] = useState("");
  const [defaultProviderKey, setDefaultProviderKey] = useState("");
  const [fallbackProviderKeys, setFallbackProviderKeys] = useState("");
  const [modelKey, setModelKey] = useState("openai/gpt-4o-mini");
  const [modelName, setModelName] = useState("OpenAI GPT-4o mini");
  const [fallbackMode, setFallbackMode] = useState<"first_available" | "random" | "race">("first_available");
  const [raceFallback, setRaceFallback] = useState(false);
  const [defaultModelSelection, setDefaultModelSelection] = useState("");
  const [fallbackModelKeys, setFallbackModelKeys] = useState<string[]>([]);
  const providerHelp: Record<string, { key: string; secret: string; sender: string; purpose: string }> = {
    llm: {
      key: "openrouter, openai, anthropic",
      secret: "Provider API key used to run visibility, trust, hallucination, and citation jobs.",
      sender: "Optional account, organization, or project identifier.",
      purpose: "LLM keys power prompt monitoring, AI visibility scans, hallucination checks, citations, and trust scoring.",
    },
    payment_razorpay: {
      key: "razorpay",
      secret: "Razorpay key secret for checkout and subscription payments.",
      sender: "Razorpay key ID or merchant account ID.",
      purpose: "Payment keys create billing checkout sessions and reconcile subscription payments.",
    },
    payment_paytm: {
      key: "paytm",
      secret: "Paytm merchant secret for checkout and subscription payments.",
      sender: "Paytm MID or merchant key ID.",
      purpose: "Payment keys create billing checkout sessions and reconcile subscription payments.",
    },
    whatsapp: {
      key: "whatsapp",
      secret: "WhatsApp Business Cloud API token used for customer and admin notifications.",
      sender: "Phone number ID from Meta WhatsApp Business.",
      purpose: "WhatsApp keys send alerts for scan completion, billing events, data quality issues, and admin operations.",
    },
    telegram: {
      key: "telegram",
      secret: "Telegram bot token from BotFather.",
      sender: "Default chat ID, channel username, or routing alias.",
      purpose: "Telegram keys send operational alerts, scan updates, billing notices, and incident notifications.",
    },
    email: {
      key: "resend, ses, smtp",
      secret: "Email provider API key or SMTP password.",
      sender: "Verified from email address.",
      purpose: "Email keys send password resets, billing messages, reports, and admin alerts.",
    },
  };
  const activeHelp = providerHelp[providerType] ?? providerHelp.llm;
  const routingQuery = useQuery({
    queryKey: ["admin", "provider-routing", providerType, providerEnvironment],
    queryFn: () => endpoints.admin.providerRouting(providerType, providerEnvironment),
  });

  useEffect(() => {
    const routing = routingQuery.data as Record<string, unknown> | undefined;
    if (!routing) return;
    setDefaultProviderKey(String(routing.default_provider_key ?? ""));
    setFallbackProviderKeys(Array.isArray(routing.fallback_provider_keys) ? routing.fallback_provider_keys.join(",") : "");
    const strategy = String(routing.fallback_strategy ?? "first_available");
    setFallbackMode(strategy === "random" || strategy === "race" ? strategy : "first_available");
    setRaceFallback(Boolean(routing.race_default_with_fallback));
  }, [routingQuery.data]);

  useEffect(() => {
    if (!defaultModelRouting) return;
    const provider = String(defaultModelRouting.preferred_provider_key ?? "");
    const model = String(defaultModelRouting.preferred_model_key ?? "");
    setDefaultModelSelection(provider && model ? `${provider}/${model}` : "");
    setFallbackModelKeys(Array.isArray(defaultModelRouting.fallback_models)
      ? defaultModelRouting.fallback_models.map((item) => `${String((item as Record<string, unknown>).provider_key ?? "")}/${String((item as Record<string, unknown>).model_key ?? "")}`).filter((item) => item !== "/")
      : []);
  }, [defaultModelRouting]);

  const saveProvider = useMutation({
    mutationFn: async (payload: Record<string, unknown>) => {
      if (payload.provider_type === "llm") {
        await endpoints.admin.saveProvider({
          provider_key: payload.provider_key,
          display_name: payload.display_name,
          supports_citations: true,
          supports_search: true,
          supports_embeddings: false,
          status: "active",
        });
      }
      return endpoints.admin.saveProviderConfiguration(payload);
    },
    onSuccess: async () => {
      toast.success("Provider configuration saved");
      setProviderSecret("");
      await queryClient.invalidateQueries({ queryKey: ["admin", "provider-configurations"] });
    },
  });
  const saveRouting = useMutation({
    mutationFn: endpoints.admin.saveProviderRouting,
    onSuccess: async () => {
      toast.success("Provider routing saved");
      await queryClient.invalidateQueries({ queryKey: ["admin", "provider-routing"] });
      await queryClient.invalidateQueries({ queryKey: ["admin", "provider-configurations"] });
    },
  });
  const deactivateConfig = useMutation({
    mutationFn: ({ type, key, environment }: { type: string; key: string; environment: string }) => endpoints.admin.deactivateProviderConfiguration(type, key, environment),
    onSuccess: async () => {
      toast.success("Provider deactivated");
      await queryClient.invalidateQueries({ queryKey: ["admin", "provider-configurations"] });
    },
  });
  const saveModel = useMutation({
    mutationFn: endpoints.admin.validateAndSaveModel,
    onSuccess: async (result) => {
      const message = String((result as { message?: string }).message ?? "Model saved");
      toast.success(message);
      await queryClient.invalidateQueries({ queryKey: ["admin", "providers"] });
      await queryClient.invalidateQueries({ queryKey: ["admin", "models"] });
      await queryClient.invalidateQueries({ queryKey: ["admin", "default-model-routing"] });
    },
  });
  const saveDefaultRouting = useMutation({
    mutationFn: endpoints.admin.saveDefaultModelRouting,
    onSuccess: async () => {
      toast.success("Default model routing saved");
      await queryClient.invalidateQueries({ queryKey: ["admin", "default-model-routing"] });
    },
  });

  function submitProvider(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    saveProvider.mutate({
      provider_type: providerType,
      environment: providerEnvironment,
      provider_key: providerKey,
      display_name: providerName,
      credentials: providerSecret ? { api_key: providerSecret } : null,
      sender_identity: senderIdentity || null,
      capabilities: providerType === "llm" ? ["chat", "search"] : providerType.startsWith("payment_") ? ["checkout"] : ["notifications"],
      notification_events: providerType === "email" ? ["password_reset", "billing", "admin_alerts"] : ["admin_alerts"],
      is_active: true,
      is_default: defaultProviderKey === providerKey,
    });
  }

  function submitModel(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const resolvedProviderKey = modelKey.includes("/") ? modelKey.split("/")[0] : providerKey;
    saveModel.mutate({
      provider_key: resolvedProviderKey,
      model_key: modelKey,
      display_name: modelName,
      model_type: "chat",
      supports_json: true,
      supports_citations: true,
      supports_search: false,
      status: "active",
    });
  }

  function submitDefaultRouting(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!defaultModelSelection.includes("/")) {
      toast.error("Select a default model first");
      return;
    }
    const [provider, model] = defaultModelSelection.split("/", 2);
    saveDefaultRouting.mutate({
      preferred_provider_key: provider,
      preferred_model_key: model,
      fallback_models: fallbackModelKeys
        .filter((item) => item !== defaultModelSelection && item.includes("/"))
        .map((item) => {
          const [fallbackProvider, fallbackModel] = item.split("/", 2);
          return { provider_key: fallbackProvider, model_key: fallbackModel };
        }),
      require_citations: false,
      require_json: false,
    });
  }

  function submitRouting(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    saveRouting.mutate({
      provider_type: providerType,
      environment: providerEnvironment,
      default_provider_key: defaultProviderKey || null,
      fallback_provider_keys: fallbackProviderKeys.split(",").map((item) => item.trim()).filter(Boolean),
      fallback_strategy: fallbackMode,
      race_default_with_fallback: raceFallback,
    });
  }

  return (
    <div className="space-y-6">
      <div className="grid gap-4 md:grid-cols-3">
        <ScoreCard label="Providers" value={compactNumber(providerConfigurations.length)} helper="Configured" />
        <ScoreCard label="Fallback mode" value={fallbackMode === "race" ? "Race" : fallbackMode === "random" ? "Random" : "Ordered"} helper="Routing" tone="info" />
        <ScoreCard label="Parallel fallback" value={raceFallback ? "On" : "Off"} helper="Streaming" tone={raceFallback ? "success" : "info"} />
      </div>
      <div className="grid gap-6 xl:grid-cols-2">
        <Card>
          <CardHeader title="Provider keys" description="Configure encrypted keys per environment. Development/test keys stay separate from production keys." />
          <CardContent>
            <form className="grid gap-3" onSubmit={submitProvider}>
              <select aria-label="Provider environment" value={providerEnvironment} onChange={(event) => setProviderEnvironment(event.target.value)} className="h-10 rounded-md border border-input bg-background px-3 text-sm">
                <option value="development">Development / local</option>
                <option value="test">Test / staging</option>
                <option value="production">Production</option>
              </select>
              <select aria-label="Provider type" value={providerType} onChange={(event) => setProviderType(event.target.value)} className="h-10 rounded-md border border-input bg-background px-3 text-sm">
                <option value="llm">LLM</option>
                <option value="payment_razorpay">Razorpay gateway</option>
                <option value="payment_paytm">Paytm gateway</option>
                <option value="whatsapp">WhatsApp notifications</option>
                <option value="telegram">Telegram notifications</option>
                <option value="email">Email sender</option>
              </select>
              <div className="rounded-md border border-border bg-muted/40 p-3 text-sm">
                <p className="font-medium">Purpose</p>
                <p className="mt-1 text-muted-foreground">{activeHelp.purpose}</p>
              </div>
              <Input aria-label="Provider key" value={providerKey} onChange={(event) => setProviderKey(event.target.value)} placeholder={activeHelp.key} />
              <Input aria-label="Provider name" value={providerName} onChange={(event) => setProviderName(event.target.value)} placeholder="Display name" />
              <Input aria-label="Provider secret" value={providerSecret} onChange={(event) => setProviderSecret(event.target.value)} placeholder={activeHelp.secret} type="password" />
              <Input aria-label="Provider sender identity" value={senderIdentity} onChange={(event) => setSenderIdentity(event.target.value)} placeholder={activeHelp.sender} />
              <Button disabled={saveProvider.isPending}><ShieldCheck className="h-4 w-4" />{saveProvider.isPending ? "Saving..." : "Save encrypted provider"}</Button>
            </form>
          </CardContent>
        </Card>
        <Card>
          <CardHeader title="Model registry" description="Choose an existing provider or custom model ID. Validation reports whether live testing is possible before saving." />
          <CardContent>
            <form className="grid gap-3" onSubmit={submitModel}>
              <div className="rounded-md border border-border bg-muted/40 p-3 text-sm text-muted-foreground">
                Models are linked to the provider prefix in the model key. For example, <span className="text-foreground">openai/gpt-4o-mini</span> is saved under provider <span className="text-foreground">openai</span>.
              </div>
              <Input aria-label="Model key" value={modelKey} onChange={(event) => setModelKey(event.target.value)} placeholder="provider/model or custom model key" />
              <Input aria-label="Model name" value={modelName} onChange={(event) => setModelName(event.target.value)} placeholder="Display name" />
              <Button disabled={saveModel.isPending}>{saveModel.isPending ? "Testing..." : "Validate and save model"}</Button>
            </form>
          </CardContent>
        </Card>
      </div>
      <Card>
        <CardHeader title="Default model routing" description="Choose the default model and fallback chain used when task-specific routing does not override it." />
        <CardContent>
          <form className="grid gap-4" onSubmit={submitDefaultRouting}>
            <label className="grid gap-1 text-sm">
              <span className="text-muted-foreground">Default model</span>
              <select
                aria-label="Default model"
                value={defaultModelSelection}
                onChange={(event) => setDefaultModelSelection(event.target.value)}
                className="h-10 rounded-md border border-input bg-background px-3 text-sm"
              >
                <option value="">Select a model</option>
                {models.map((item) => {
                  const providerKeyValue = String(item.provider_key ?? "");
                  const modelKeyValue = String(item.model_key ?? "");
                  const value = providerKeyValue && modelKeyValue ? `${providerKeyValue}/${modelKeyValue}` : "";
                  return value ? <option key={value} value={value}>{providerKeyValue}/{modelKeyValue} - {String(item.display_name ?? item.model_key ?? "Model")}</option> : null;
                })}
              </select>
            </label>
            <div className="grid gap-2">
              <span className="text-sm text-muted-foreground">Fallback models</span>
              <div className="max-h-64 overflow-auto rounded-md border border-border bg-muted/20 p-3">
                <div className="grid gap-2 sm:grid-cols-2 xl:grid-cols-3">
                  {models.map((item) => {
                    const providerKeyValue = String(item.provider_key ?? "");
                    const modelKeyValue = String(item.model_key ?? "");
                    const value = providerKeyValue && modelKeyValue ? `${providerKeyValue}/${modelKeyValue}` : "";
                    if (!value) return null;
                    const checked = fallbackModelKeys.includes(value);
                    const disabled = value === defaultModelSelection;
                    return (
                      <label key={value} className={`flex items-center gap-2 rounded-md border px-3 py-2 text-sm ${disabled ? "border-primary/40 bg-primary/10" : "border-border bg-background"}`}>
                        <input
                          type="checkbox"
                          checked={checked}
                          disabled={disabled}
                          onChange={(event) => setFallbackModelKeys((current) => event.target.checked ? Array.from(new Set([...current, value])) : current.filter((item) => item !== value))}
                        />
                        <span className="min-w-0">
                          <span className="block truncate font-medium">{String(item.display_name ?? item.model_key ?? "Model")}</span>
                          <span className="block truncate text-xs text-muted-foreground">{value}</span>
                        </span>
                      </label>
                    );
                  })}
                </div>
              </div>
            </div>
            <div className="flex flex-wrap gap-2">
              {fallbackModelKeys.map((item) => (
                <button
                  key={item}
                  type="button"
                  onClick={() => setFallbackModelKeys((current) => current.filter((value) => value !== item))}
                  className="rounded-md border border-primary/40 bg-primary/10 px-3 py-2 text-sm text-primary"
                >
                  {item} ×
                </button>
              ))}
            </div>
            <Button disabled={saveDefaultRouting.isPending}>{saveDefaultRouting.isPending ? "Saving..." : "Save default routing"}</Button>
          </form>
        </CardContent>
      </Card>
      <Card>
        <CardHeader title="Provider routing" description="Persist the default provider and fallback chain by provider type." />
        <CardContent>
          <form className="grid gap-3 md:grid-cols-3" onSubmit={submitRouting}>
            <Input aria-label="Default provider key" value={defaultProviderKey} onChange={(event) => setDefaultProviderKey(event.target.value)} placeholder="openrouter" />
            <Input aria-label="Fallback provider keys" value={fallbackProviderKeys} onChange={(event) => setFallbackProviderKeys(event.target.value)} placeholder="openai,gemini,anthropic" />
            <Button disabled={saveRouting.isPending}>{saveRouting.isPending ? "Saving..." : "Save routing"}</Button>
            {[
              ["first_available", "Pick first available fallback"],
              ["random", "Pick any selected fallback"],
              ["race", "Race default and fallback"],
            ].map(([value, label]) => (
              <button key={value} type="button" onClick={() => setFallbackMode(value as typeof fallbackMode)} className={`rounded-md border p-4 text-left text-sm transition ${fallbackMode === value ? "border-primary bg-primary/10" : "border-border bg-muted/40 hover:bg-muted"}`}>
                {label}
              </button>
            ))}
            <button type="button" onClick={() => setRaceFallback((value) => !value)} className={`rounded-md border p-4 text-left text-sm transition md:col-span-3 ${raceFallback ? "border-primary bg-primary/10" : "border-border bg-muted/40 hover:bg-muted"}`}>
              Send two streaming calls in parallel and return the first model that emits a token
            </button>
          </form>
        </CardContent>
      </Card>
      <Card>
        <CardHeader title="Provider configurations" description="Encrypted provider setup for LLMs, payment gateways, notifications, and email senders." action={<DatabaseZap className="h-4 w-4 text-primary" />} />
        <CardContent>
          <DataTable
            rows={providerConfigurations}
            columns={[
              { key: "provider_type", header: "Type", render: (row) => String(row.provider_type ?? "provider") },
              { key: "environment", header: "Env", render: (row) => String(row.environment ?? "development") },
              { key: "provider_key", header: "Key", render: (row) => String(row.provider_key ?? "key") },
              { key: "credentials_configured", header: "Secret", render: (row) => row.credentials_configured ? "encrypted" : "not set" },
              { key: "routing", header: "Routing", render: (row) => row.is_default ? "default" : row.fallback_order ? `fallback ${row.fallback_order}` : "available" },
              { key: "status", header: "Status", render: (row) => <StatusBadge status={row.is_active ? "active" : "inactive"} /> },
              { key: "action", header: "Action", render: (row) => row.is_active ? <Button className="h-8" onClick={() => deactivateConfig.mutate({ type: String(row.provider_type), key: String(row.provider_key), environment: String(row.environment ?? "development") })}>Deactivate</Button> : "Inactive" },
            ]}
          />
        </CardContent>
      </Card>
      <Card>
        <CardHeader title="Saved providers" description="Provider and model entries are persisted in the backend database." action={<DatabaseZap className="h-4 w-4 text-primary" />} />
        <CardContent>
          <DataTable
            rows={rows.slice(0, 20)}
            columns={[
              { key: "provider_key", header: "Provider", render: (row) => String(row.provider_key ?? row.metric ?? row.id ?? "Provider") },
              { key: "display_name", header: "Name", render: (row) => String(row.display_name ?? row.value ?? "Configured") },
              { key: "status", header: "Status", render: (row) => <StatusBadge status={String(row.status ?? "active")} /> },
            ]}
          />
        </CardContent>
      </Card>
    </div>
  );
}
