import { AppShell } from "@/components/layout/app-shell";
import { PageHeader } from "@/components/layout/page-header";
import { Card, CardContent, CardHeader } from "@/components/ui/card";

export default function SettingsPage() {
  return (
    <AppShell>
      <div className="space-y-6">
        <PageHeader title="Workspace settings" description="Global preferences, API connection settings, theme, notifications, and account controls." />
        <Card>
          <CardHeader title="Environment" description="Frontend reads API base URL from NEXT_PUBLIC_API_URL." />
          <CardContent className="text-sm text-muted-foreground">Current API URL: {process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8000"}</CardContent>
        </Card>
      </div>
    </AppShell>
  );
}
