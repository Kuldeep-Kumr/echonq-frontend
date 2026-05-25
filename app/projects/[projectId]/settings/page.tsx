import { AppShell } from "@/components/layout/app-shell";
import { ProjectSettingsPage } from "@/features/projects/project-settings-page";

export default async function Page({ params }: { params: Promise<{ projectId: string }> }) {
  const { projectId } = await params;
  return <AppShell projectId={projectId}><ProjectSettingsPage projectId={projectId} /></AppShell>;
}
