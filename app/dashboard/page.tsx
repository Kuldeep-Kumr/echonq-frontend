"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { FormEvent, useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { ArrowRight, Building2, Plus, Sparkles } from "lucide-react";
import { AppShell } from "@/components/layout/app-shell";
import { PageHeader } from "@/components/layout/page-header";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ErrorState } from "@/components/states/error-state";
import { PageSkeleton } from "@/components/states/loading-skeleton";
import { endpoints } from "@/lib/api/endpoints";
import type { Organization } from "@/lib/api/types";
import { useOrganizations, useProjects } from "@/features/projects/use-project-data";

function WorkspaceSetup({ organization }: { organization?: Organization }) {
  const router = useRouter();
  const queryClient = useQueryClient();
  const [organizationName, setOrganizationName] = useState("Acme AI Labs");
  const [projectName, setProjectName] = useState("Acme AI Labs");
  const [website, setWebsite] = useState("https://example.com");
  const createWorkspace = useMutation({
    mutationFn: async () => {
      const org = organization ?? await endpoints.organizations.create({ name: organizationName, website_url: website });
      const project = await endpoints.projects.create({
        organization_id: org.id,
        name: projectName,
        description: "AI discoverability workspace",
        target_market: "B2B buyers",
        primary_language: "en",
      });
      return { org, project };
    },
    onSuccess: async ({ project }) => {
      toast.success("Workspace stored in database");
      await queryClient.invalidateQueries({ queryKey: ["organizations"] });
      await queryClient.invalidateQueries({ queryKey: ["projects"] });
      router.push(`/projects/${project.id}`);
    },
  });

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    createWorkspace.mutate();
  }

  return (
    <Card className="dashboard-panel animate-rise">
      <CardHeader title="Create your first workspace" description="This writes a real organization and project through the backend API." action={<Sparkles className="h-4 w-4 text-primary" />} />
      <CardContent>
        <form className="grid gap-3 lg:grid-cols-[1fr_1fr_1fr_auto]" onSubmit={submit}>
          <Input aria-label="Organization name" value={organization?.name ?? organizationName} onChange={(event) => setOrganizationName(event.target.value)} placeholder="Organization name" required disabled={Boolean(organization)} />
          <Input aria-label="Project name" value={projectName} onChange={(event) => setProjectName(event.target.value)} placeholder="Project name" required />
          <Input aria-label="Website URL" value={website} onChange={(event) => setWebsite(event.target.value)} placeholder="https://example.com" />
          <Button disabled={createWorkspace.isPending}>
            <Plus className="h-4 w-4" />
            {createWorkspace.isPending ? "Creating" : "Create"}
          </Button>
        </form>
        {createWorkspace.isError ? <p className="mt-3 text-sm text-destructive">{(createWorkspace.error as Error).message}</p> : null}
      </CardContent>
    </Card>
  );
}

export default function DashboardPage() {
  const organizations = useOrganizations();
  const projects = useProjects();
  const loading = organizations.isLoading || projects.isLoading;
  const error = organizations.error ?? projects.error;
  return (
    <AppShell projectId={projects.data?.[0]?.id ?? "demo-project"}>
      <div className="space-y-6">
        <PageHeader title="Workspace dashboard" description="Select a project to inspect AI visibility, trust, hallucination, citation, and agent-readiness infrastructure." />
        {loading ? <PageSkeleton /> : null}
        {error ? <ErrorState message={(error as Error).message} onRetry={() => { organizations.refetch(); projects.refetch(); }} /> : null}
        {!loading && !error && !projects.data?.length ? <WorkspaceSetup organization={organizations.data?.[0]} /> : null}
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {(projects.data ?? []).map((project) => (
            <Card key={project.id} className="interactive-card">
              <CardHeader title={project.brand_name ?? project.name} description={project.domain ?? "No domain configured"} action={<Building2 className="h-4 w-4 text-primary" />} />
              <CardContent>
                <p className="text-sm text-muted-foreground">Project status: {project.status ?? "active"}</p>
                <Link
                  href={`/projects/${project.id}`}
                  className="mt-5 inline-flex h-10 w-full items-center justify-center gap-2 rounded-md bg-primary px-4 text-sm font-medium text-primary-foreground shadow-sm transition hover:opacity-90"
                >
                  Open project <ArrowRight className="h-4 w-4" />
                </Link>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </AppShell>
  );
}
