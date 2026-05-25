import { AppShell } from "@/components/layout/app-shell";
import { FeaturePage } from "@/features/projects/feature-page";

export default async function Page({ params }: { params: Promise<{ projectId: string }> }) {
  const { projectId } = await params;
  return <AppShell projectId={projectId}><FeaturePage projectId={projectId} feature="recommendations" /></AppShell>;
}
