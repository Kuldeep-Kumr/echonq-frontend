"use client";

import { RefreshCw, Zap } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { ScoreCard } from "@/components/charts/score-card";
import { TrendChart } from "@/components/charts/trend-chart";
import { DataTable, StatusBadge } from "@/components/tables/data-table";
import { PageHeader } from "@/components/layout/page-header";
import { ErrorState } from "@/components/states/error-state";
import { PageSkeleton } from "@/components/states/loading-skeleton";
import { EmptyState } from "@/components/states/empty-state";
import { endpoints } from "@/lib/api/endpoints";
import type { JobType } from "@/lib/api/types";
import { compactNumber, percent, score } from "@/lib/utils/format";
import { useFeatureList, useProjectPage } from "./use-project-data";
import { JobQueuePanel, useQueueJob } from "./job-queue-panel";

type FeatureConfig = {
  title: string;
  description: string;
  page?: "visibility" | "trust" | "reputation" | "recommendations" | "operations" | "onboarding";
  list?: "hallucinations" | "citations" | "crawlerEvents" | "agentProfiles" | "knowledgeFacts" | "competitiveDashboard" | "reports";
  primaryMetric: string;
  secondaryMetric: string;
  action: string;
  jobType?: JobType;
};

export const featureConfigs: Record<string, FeatureConfig> = {
  visibility: {
    title: "AI Visibility",
    description: "Track brand mentions, model coverage, prompt performance, and competitive share of voice across LLM answers.",
    page: "visibility",
    primaryMetric: "Mention rate",
    secondaryMetric: "Prompt runs",
    action: "Run prompt set",
    jobType: "data_quality_run",
  },
  trust: {
    title: "AI Trust Score",
    description: "Score the machine-readable trust signals that make the brand more likely to be cited and recommended.",
    page: "trust",
    primaryMetric: "Trust score",
    secondaryMetric: "Weak signals",
    action: "Recalculate",
    jobType: "trust_score_calculation",
  },
  hallucinations: {
    title: "Hallucination Monitoring",
    description: "Detect wrong claims, incorrect citations, stale business facts, and misinformation risk by severity.",
    list: "hallucinations",
    primaryMetric: "Open reports",
    secondaryMetric: "Critical risk",
    action: "Detect text",
    jobType: "hallucination_detection",
  },
  recommendations: {
    title: "GEO Recommendations",
    description: "Prioritized recommendations for semantic markup, citations, retrieval structure, and AI-readable pages.",
    page: "recommendations",
    primaryMetric: "Open work",
    secondaryMetric: "Critical",
    action: "Generate",
    jobType: "recommendation_generation",
  },
  citations: {
    title: "Citation Intelligence",
    description: "Understand which domains AI systems cite, citation authority, competitor citation overlap, and source gaps.",
    list: "citations",
    primaryMetric: "Citations",
    secondaryMetric: "Domains",
    action: "Process text",
    jobType: "citation_processing",
  },
  crawler: {
    title: "Crawler Analytics",
    description: "Monitor AI bots, fetch frequency, important page access, ingestion health, and retrieval readiness.",
    page: "operations",
    list: "crawlerEvents",
    primaryMetric: "AI bot events",
    secondaryMetric: "Pages fetched",
    action: "Ingest event",
    jobType: "data_quality_run",
  },
  "agent-profiles": {
    title: "Agent Profiles",
    description: "Generate semantic business cards and machine-readable profiles for autonomous AI agents.",
    list: "agentProfiles",
    primaryMetric: "Profiles",
    secondaryMetric: "Readiness",
    action: "Generate profile",
    jobType: "agent_profile_generation",
  },
  "knowledge-base": {
    title: "Knowledge Base",
    description: "Manage verified facts, source conflicts, truth profiles, and approval workflows for AI trust.",
    list: "knowledgeFacts",
    primaryMetric: "Facts",
    secondaryMetric: "Conflicts",
    action: "Add source",
    jobType: "data_quality_run",
  },
  competitive: {
    title: "Competitive Intelligence",
    description: "Compare share of voice, positioning, semantic gaps, competitor movement, and market map signals.",
    list: "competitiveDashboard",
    primaryMetric: "Share of voice",
    secondaryMetric: "Open gaps",
    action: "Analyze",
    jobType: "data_quality_run",
  },
  reputation: {
    title: "AI Reputation",
    description: "Track brand narratives, reputation risks, sentiment drift, and brand safety alerts in AI answers.",
    page: "reputation",
    primaryMetric: "Reputation",
    secondaryMetric: "Risks",
    action: "Evaluate alerts",
    jobType: "data_quality_run",
  },
  reports: {
    title: "Reports",
    description: "Generate executive, visibility, trust, and attribution reports for stakeholders.",
    list: "reports",
    primaryMetric: "Reports",
    secondaryMetric: "Scheduled",
    action: "Generate report",
    jobType: "data_quality_run",
  },
};

function valueFrom(data: unknown, keys: string[]) {
  if (!data || typeof data !== "object") return 0;
  const stack = [data as Record<string, unknown>];
  while (stack.length) {
    const item = stack.pop()!;
    for (const key of keys) {
      if (typeof item[key] === "number") return item[key] as number;
    }
    for (const value of Object.values(item)) {
      if (value && typeof value === "object" && !Array.isArray(value)) stack.push(value as Record<string, unknown>);
    }
  }
  return 0;
}

const featureMetricKeys: Record<keyof typeof featureConfigs, { primary: string[]; secondary: string[] }> = {
  visibility: {
    primary: ["mention_rate"],
    secondary: ["total_runs"],
  },
  trust: {
    primary: ["current_score", "score"],
    secondary: ["weakest_signals.length", "component_scores.hallucination_score"],
  },
  hallucinations: {
    primary: ["total", "open"],
    secondary: ["critical", "high"],
  },
  recommendations: {
    primary: ["summary.total_open"],
    secondary: ["summary.critical_count", "recommendations_by_priority.critical"],
  },
  citations: {
    primary: ["total", "citation_count"],
    secondary: ["unique_domains"],
  },
  crawler: {
    primary: ["crawler_summary.ai_bot_events", "jobs_summary.completed_count"],
    secondary: ["crawler_summary.pages_fetched", "jobs_summary.failed_count"],
  },
  "agent-profiles": {
    primary: ["total", "profiles"],
    secondary: ["readiness", "completeness_score"],
  },
  "knowledge-base": {
    primary: ["total", "facts"],
    secondary: ["conflicts"],
  },
  competitive: {
    primary: ["share_of_voice", "visibility_score"],
    secondary: ["open_gaps", "high"],
  },
  reputation: {
    primary: ["reputation_score.score"],
    secondary: ["risks.length", "alerts.length"],
  },
  reports: {
    primary: ["total", "reports"],
    secondary: ["scheduled"],
  },
};

function valueAtPath(data: unknown, path: string): number | undefined {
  if (!data || typeof data !== "object") return undefined;
  const parts = path.split(".");
  let current: unknown = data;
  for (const part of parts) {
    if (part === "length") {
      if (Array.isArray(current)) return current.length;
      return undefined;
    }
    if (!current || typeof current !== "object") return undefined;
    current = (current as Record<string, unknown>)[part];
  }
  return typeof current === "number" ? current : undefined;
}

function featureValue(data: unknown, paths: string[]) {
  for (const path of paths) {
    const value = valueAtPath(data, path);
    if (typeof value === "number") return value;
  }
  return valueFrom(data, paths);
}

export function FeaturePage({ projectId, feature }: { projectId: string; feature: keyof typeof featureConfigs }) {
  const config = featureConfigs[feature];
  const project = useQuery({
    queryKey: ["project", projectId],
    queryFn: () => endpoints.projects.get(projectId),
    enabled: feature === "reports",
  });
  const queueJob = useQueueJob(projectId, project.data?.organization_id);
  const aggregate = useProjectPage(projectId, config.page ?? "operations");
  const list = useFeatureList(projectId, config.list, project.data?.organization_id);
  const isLoading = (config.page && aggregate.isLoading) || (feature === "reports" && project.isLoading) || (config.list && list.isLoading);
  const isError = (config.page && aggregate.isError) || project.isError || (config.list && list.isError);
  const data = aggregate.data ?? {};
  const rows = ((Array.isArray(list.data) ? list.data : []) as Record<string, unknown>[]).slice(0, 8);

  if (isLoading) return <PageSkeleton />;
  if (isError) return <ErrorState message={((aggregate.error ?? project.error ?? list.error) as Error)?.message} onRetry={() => { aggregate.refetch(); project.refetch(); list.refetch(); }} />;

  const metricKeys = featureMetricKeys[feature];
  const first = featureValue(data, metricKeys.primary);
  const second = featureValue(data, metricKeys.secondary);
  const modulesLoaded = data.meta?.modules_loaded?.length ?? 0;
  const modulesFailed = data.meta?.modules_failed?.length ?? 0;
  const chartMode = feature === "citations" || feature === "crawler" ? "bar" : "area";

  return (
    <div className="space-y-6">
      <PageHeader
        title={config.title}
        description={config.description}
        actions={<Button disabled={queueJob.isPending || !config.jobType} onClick={() => config.jobType && queueJob.mutate(config.jobType)}><Zap className="h-4 w-4" />{config.action}</Button>}
      />
      <div className="grid gap-4 md:grid-cols-3">
        <ScoreCard label={config.primaryMetric} value={feature === "visibility" || feature === "competitive" ? percent(first) : score(first)} info="Primary health signal for this module. For scores and rates, higher is generally better unless the label describes open risk." />
        <ScoreCard label={config.secondaryMetric} value={compactNumber(second)} tone={second > 20 ? "warning" : "info"} info="Secondary volume or risk count from persisted backend data. For open issues, lower is better; for coverage counts, higher is better." />
        <ScoreCard
          label="Connected signals"
          value={compactNumber(modulesLoaded)}
          helper={modulesLoaded ? "Connected" : "No source data yet"}
          tone={modulesFailed ? "warning" : modulesLoaded ? "success" : "info"}
        />
      </div>
      <div className="grid gap-6 xl:grid-cols-[1.35fr_1fr]">
        <Card>
          <CardHeader title={`${config.title} trend`} description="Responsive visualization backed by page aggregates where available." />
          <CardContent><TrendChart data={[]} mode={chartMode} /></CardContent>
        </Card>
        <Card>
          <CardHeader title="Operational signals" action={<RefreshCw className="h-4 w-4 text-primary" />} />
          <CardContent className="space-y-3">
            {["API-backed", "BFF preferred", "Safe retry", "Empty-state ready"].map((item) => (
              <div key={item} className="flex items-center justify-between rounded-md bg-muted/60 p-3 text-sm">
                <span>{item}</span>
                <StatusBadge status="active" />
              </div>
            ))}
          </CardContent>
        </Card>
      </div>
      <Card>
        <CardHeader title={`${config.title} records`} description="Direct endpoint data for this project." />
        <CardContent>
          {rows.length ? (
            <DataTable
              rows={rows}
              columns={[
                { key: "title", header: "Name", render: (row) => String(row.title ?? row.name ?? row.claim ?? row.url ?? row.event_type ?? row.id ?? "Record") },
                { key: "category", header: "Category", render: (row) => String(row.category ?? row.type ?? row.provider ?? "General") },
                { key: "status", header: "Status", render: (row) => <StatusBadge status={String(row.status ?? row.priority ?? "active")} /> },
              ]}
            />
          ) : (
            <EmptyState title="No records yet" description="The backend endpoint returned an empty collection for this project." />
          )}
        </CardContent>
      </Card>
      <JobQueuePanel projectId={projectId} />
    </div>
  );
}
