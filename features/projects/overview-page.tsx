"use client";

import { Activity, Bot, Brain, FileWarning, Lightbulb, Network, ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { ScoreCard } from "@/components/charts/score-card";
import { TrendChart } from "@/components/charts/trend-chart";
import { DataTable, StatusBadge } from "@/components/tables/data-table";
import { ErrorState } from "@/components/states/error-state";
import { PageSkeleton } from "@/components/states/loading-skeleton";
import { PageHeader } from "@/components/layout/page-header";
import { compactNumber, percent, relativeDate, score } from "@/lib/utils/format";
import { JobQueuePanel, useQueueJob } from "./job-queue-panel";
import { useProjectDashboard } from "./use-project-data";

function getNumber(source: unknown, keys: string[], fallback = 0) {
  if (!source || typeof source !== "object") return fallback;
  for (const key of keys) {
    const value = (source as Record<string, unknown>)[key];
    if (typeof value === "number") return value;
  }
  return fallback;
}

export function ProjectOverviewPage({ projectId }: { projectId: string }) {
  const query = useProjectDashboard(projectId);
  const queueJob = useQueueJob(projectId, query.data?.project.organization_id);
  if (query.isLoading) return <PageSkeleton />;
  if (query.isError) return <ErrorState message={(query.error as Error).message} onRetry={() => query.refetch()} />;

  const data = query.data!;
  const events = ((data.latest_events as { items?: Record<string, unknown>[] } | undefined)?.items ?? []) as Record<string, unknown>[];
  const recommendations = (data.setup_recommendations as Record<string, unknown>[] | undefined) ?? [];

  return (
    <div className="space-y-6">
      <PageHeader
        title={data.project.brand_name ?? data.project.name}
        description="Monitor how AI systems discover, trust, cite, and recommend this business across the agentic web."
        actions={<Button disabled={queueJob.isPending} onClick={() => queueJob.mutate("data_quality_run")}><Activity className="h-4 w-4" />Run discovery scan</Button>}
      />
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        <ScoreCard label="AI visibility" value={score(getNumber(data.visibility_overview, ["visibility_score", "score"], 0))} helper={percent(getNumber(data.visibility_overview, ["mention_rate"], 0))} info="How often AI answers mention this business. Higher is better; low values mean the brand is not being discovered." />
        <ScoreCard label="Trust score" value={score(getNumber(data.trust_score, ["score", "trust_score"], 0))} helper={data.trust_score ? "Machine trust" : "Not calculated"} tone="info" info="Composite score for profile completeness, citations, hallucination risk, consistency, and machine readability. Higher is better." />
        <ScoreCard label="Hallucinations" value={compactNumber(getNumber(data.hallucination_summary, ["open_reports", "open_count"], 0))} helper="Open" tone="warning" info="Open incorrect or risky AI claims detected for this project. Lower is better; zero is ideal." />
        <ScoreCard label="Citations" value={compactNumber(getNumber(data.citation_summary, ["total_citations", "total"], 0))} helper="Indexed" info="Number of citations extracted from AI responses. More high-authority citations is good; missing citations means weak evidence coverage." />
      </div>
      <div className="grid gap-6 xl:grid-cols-[1.5fr_1fr]">
        <Card>
          <CardHeader title="AI discoverability trend" description="Visibility and trust movement from BFF aggregates and latest runs." />
          <CardContent><TrendChart data={[]} /></CardContent>
        </Card>
        <Card>
          <CardHeader title="Business infrastructure posture" />
          <CardContent className="space-y-4">
            {[
              ["Crawler activity", compactNumber(getNumber(data.crawler_summary, ["ai_bot_events", "total_events"], 0)), Bot],
              ["Agent profiles", compactNumber(getNumber(data.agent_profile_summary, ["total_profiles"], 0)), Brain],
              ["Competitive share", percent(getNumber(data.competitive_summary, ["share_of_voice"], 0)), Network],
              ["Data quality", data.data_quality_summary ? "Needs review" : "Not configured", ShieldCheck],
            ].map(([label, value, Icon]) => (
              <div key={String(label)} className="flex items-center justify-between rounded-md bg-muted/60 p-3">
                <div className="flex items-center gap-3"><Icon className="h-4 w-4 text-primary" /><span className="text-sm">{String(label)}</span></div>
                <span className="text-sm font-semibold">{String(value)}</span>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>
      <JobQueuePanel projectId={projectId} />
      <div className="grid gap-6 xl:grid-cols-2">
        <Card>
          <CardHeader title="Attention items" action={<FileWarning className="h-4 w-4 text-amber-500" />} />
          <CardContent>
            <DataTable
              rows={recommendations}
              columns={[
                { key: "title", header: "Recommendation" },
                { key: "category", header: "Category" },
                { key: "priority", header: "Priority", render: (row) => <StatusBadge status={String(row.priority ?? "open")} /> },
              ]}
            />
          </CardContent>
        </Card>
        <Card>
          <CardHeader title="Latest events" action={<Lightbulb className="h-4 w-4 text-primary" />} />
          <CardContent>
            <DataTable
              rows={events}
              columns={[
                { key: "event_type", header: "Event" },
                { key: "created_at", header: "When", render: (row) => relativeDate(String(row.created_at ?? "")) },
                { key: "status", header: "Status", render: () => <StatusBadge status="processed" /> },
              ]}
            />
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
