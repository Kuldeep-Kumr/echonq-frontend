"use client";

import { useMemo, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { CheckCircle2, Clock3, Loader2, Play, XCircle } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { StatusBadge } from "@/components/tables/data-table";
import { endpoints } from "@/lib/api/endpoints";
import type { BackgroundJob, JobStatus, JobType } from "@/lib/api/types";
import { relativeDate } from "@/lib/utils/format";

const statusProgress: Record<JobStatus, number> = {
  queued: 12,
  running: 58,
  retrying: 42,
  completed: 100,
  failed: 100,
  cancelled: 100,
};

const statusIcon: Record<JobStatus, typeof Clock3> = {
  queued: Clock3,
  running: Loader2,
  retrying: Loader2,
  completed: CheckCircle2,
  failed: XCircle,
  cancelled: XCircle,
};

export function jobLabel(type: string) {
  return type.replaceAll("_", " ").replace(/\b\w/g, (letter) => letter.toUpperCase());
}

function jobDisplayName(job: Pick<BackgroundJob, "job_type" | "payload">) {
  const label = job.payload?.display_name;
  return typeof label === "string" && label.trim() ? label : jobLabel(String(job.job_type));
}

export function useQueueJob(projectId: string, organizationId?: string | null) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (job_type: JobType) => {
      const created = await endpoints.jobs.create({
        job_type,
        organization_id: organizationId ?? undefined,
        project_id: projectId,
        payload: {
          project_id: projectId,
          display_name: jobLabel(job_type),
        },
        priority: job_type === "data_quality_run" ? "normal" : "high",
      });
      return endpoints.jobs.process(created.job_id);
    },
    onSuccess: async (result) => {
      toast.success(result.status === "completed" ? "Job completed" : `Job ${result.status}`);
      await queryClient.invalidateQueries({ queryKey: ["jobs", projectId] });
      await queryClient.invalidateQueries({ queryKey: ["project-dashboard", projectId] });
      await queryClient.invalidateQueries({ queryKey: ["project-page", projectId] });
      await queryClient.invalidateQueries({ queryKey: ["feature-list", projectId] });
      await queryClient.invalidateQueries({ queryKey: ["project", projectId] });
    },
  });
}

export function JobQueuePanel({ projectId }: { projectId: string }) {
  const queryClient = useQueryClient();
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const jobs = useQuery({
    queryKey: ["jobs", projectId],
    queryFn: () => endpoints.jobs.list(projectId),
    refetchInterval: 5000,
  });
  const selectedJob = useMemo(
    () => jobs.data?.find((job) => job.id === selectedId) ?? jobs.data?.[0],
    [jobs.data, selectedId],
  );
  const process = useMutation({
    mutationFn: (job: BackgroundJob) => endpoints.jobs.process(job.id),
    onSuccess: async () => {
      toast.success("Job processed");
      await queryClient.invalidateQueries({ queryKey: ["jobs", projectId] });
      await queryClient.invalidateQueries({ queryKey: ["project-dashboard", projectId] });
      await queryClient.invalidateQueries({ queryKey: ["project-page", projectId] });
      await queryClient.invalidateQueries({ queryKey: ["feature-list", projectId] });
      await queryClient.invalidateQueries({ queryKey: ["project", projectId] });
    },
  });

  return (
    <Card>
      <CardHeader title="Queued infrastructure work" description="Every button-triggered task is stored in the backend job queue with status, attempts, output, and errors." />
      <CardContent className="grid gap-4 xl:grid-cols-[1fr_1.1fr]">
        <div className="space-y-2">
          {(jobs.data ?? []).length ? (jobs.data ?? []).map((job) => {
            const Icon = statusIcon[job.status];
            return (
              <button
                key={job.id}
                type="button"
                onClick={() => setSelectedId(job.id)}
                className="w-full rounded-md border border-border bg-muted/45 p-3 text-left transition hover:border-primary/50 hover:bg-muted"
              >
                <div className="flex items-center justify-between gap-3">
                  <span className="flex min-w-0 items-center gap-2 text-sm font-medium">
                    <Icon className={job.status === "running" || job.status === "retrying" ? "h-4 w-4 animate-spin text-primary" : "h-4 w-4 text-primary"} />
                    <span className="truncate">{jobDisplayName(job)}</span>
                  </span>
                  <StatusBadge status={job.status} />
                </div>
                <p className="mt-2 text-xs text-muted-foreground">Created {relativeDate(job.created_at)} · Attempt {job.attempt_count}/{job.max_attempts}</p>
              </button>
            );
          }) : (
            <div className="rounded-md border border-dashed border-border p-5 text-sm text-muted-foreground">
              No queued jobs yet. Run discovery, recalculate trust, generate recommendations, or run data quality.
            </div>
          )}
        </div>
        <div className="rounded-md border border-border bg-background/60 p-4">
          {selectedJob ? (
            <div className="space-y-4">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <h3 className="text-sm font-semibold">{jobDisplayName(selectedJob)}</h3>
                  <p className="mt-1 break-all text-xs text-muted-foreground">{selectedJob.id}</p>
                </div>
                <Button
                  className="h-9"
                  disabled={process.isPending || selectedJob.status === "completed" || selectedJob.status === "cancelled"}
                  onClick={() => process.mutate(selectedJob)}
                >
                  <Play className="h-4 w-4" />
                  Process now
                </Button>
              </div>
              <div>
                <div className="mb-2 flex justify-between text-xs text-muted-foreground">
                  <span>{selectedJob.status}</span>
                  <span>{statusProgress[selectedJob.status]}%</span>
                </div>
                <div className="h-2 rounded-full bg-muted">
                  <div className="h-2 rounded-full bg-primary transition-all" style={{ width: `${statusProgress[selectedJob.status]}%` }} />
                </div>
              </div>
              <dl className="grid gap-3 text-sm sm:grid-cols-2">
                <div><dt className="text-muted-foreground">Scheduled</dt><dd>{relativeDate(selectedJob.scheduled_at)}</dd></div>
                <div><dt className="text-muted-foreground">Updated</dt><dd>{relativeDate(selectedJob.updated_at)}</dd></div>
                <div><dt className="text-muted-foreground">Started</dt><dd>{selectedJob.started_at ? relativeDate(selectedJob.started_at) : "Not started"}</dd></div>
                <div><dt className="text-muted-foreground">Completed</dt><dd>{selectedJob.completed_at ? relativeDate(selectedJob.completed_at) : "Not completed"}</dd></div>
              </dl>
              {selectedJob.error_message ? <p className="rounded-md bg-destructive/10 p-3 text-sm text-destructive">{selectedJob.error_message}</p> : null}
              <pre className="max-h-44 overflow-auto rounded-md bg-muted p-3 text-xs text-muted-foreground">{JSON.stringify(selectedJob.output ?? selectedJob.payload, null, 2)}</pre>
            </div>
          ) : (
            <p className="text-sm text-muted-foreground">Select a queued task to inspect progress and output.</p>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
