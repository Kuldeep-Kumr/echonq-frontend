import { AppShell } from "@/components/layout/app-shell";
import { ProjectOverviewPage } from "@/features/projects/overview-page";

export default async function ProjectPage({ params }: { params: Promise<{ projectId: string }> }) {
  const { projectId } = await params;
  return (
    <AppShell projectId={projectId}>
      <ProjectOverviewPage projectId={projectId} />
    </AppShell>
  );
}
