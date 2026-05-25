"use client";

import { useState } from "react";
import { useMutation, useQuery } from "@tanstack/react-query";
import { toast } from "sonner";
import { Bell, Check, CreditCard, MessageCircle } from "lucide-react";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { PageHeader } from "@/components/layout/page-header";
import { ErrorState } from "@/components/states/error-state";
import { PageSkeleton } from "@/components/states/loading-skeleton";
import { Button } from "@/components/ui/button";
import { endpoints } from "@/lib/api/endpoints";
import type { Subscription } from "@/lib/api/types";
import { percent } from "@/lib/utils/format";

const plans: Array<{
  key: Subscription["plan"];
  name: string;
  price: string;
  prompts: string;
  features: string[];
}> = [
  { key: "starter", name: "Starter", price: "Free trial", prompts: "100 prompts / month", features: ["1 project", "3 competitors", "Basic trust and visibility"] },
  { key: "growth", name: "Growth", price: "₹4,999 / month", prompts: "500 prompts / month", features: ["5 projects", "10 competitors", "GEO recommendations", "Reports"] },
  { key: "scale", name: "Scale", price: "₹14,999 / month", prompts: "2,000 prompts / month", features: ["20 projects", "25 competitors", "Crawler analytics", "Priority queues"] },
  { key: "enterprise", name: "Enterprise", price: "Talk to sales", prompts: "Custom usage", features: ["Custom limits", "Admin controls", "Security reviews", "Dedicated support"] },
];

export function ProjectSettingsPage({ projectId }: { projectId: string }) {
  const [whatsapp, setWhatsapp] = useState(false);
  const project = useQuery({ queryKey: ["project", projectId], queryFn: () => endpoints.projects.get(projectId) });
  const subscription = useQuery({
    queryKey: ["subscription", project.data?.organization_id],
    enabled: Boolean(project.data?.organization_id),
    queryFn: () => endpoints.billing.subscription(project.data!.organization_id!),
  });
  const checkout = useMutation({
    mutationFn: (plan: Subscription["plan"]) =>
      endpoints.billing.checkout(project.data!.organization_id!, plan, whatsapp),
    onSuccess: (result) => {
      if (result.checkout_url) {
        window.location.href = result.checkout_url;
        return;
      }
      toast.info(result.message);
    },
  });

  if (project.isLoading || subscription.isLoading) return <PageSkeleton />;
  if (project.isError || subscription.isError) {
    return <ErrorState message={((project.error ?? subscription.error) as Error).message} onRetry={() => { project.refetch(); subscription.refetch(); }} />;
  }

  const sub = subscription.data;
  const usage = sub ? sub.monthly_prompt_used / Math.max(sub.monthly_prompt_limit, 1) : 0;

  return (
    <div className="space-y-6">
      <PageHeader title="Billing" description="Manage your plan, free usage, paid upgrades, and optional notification add-ons." />
      <Card>
        <CardHeader title="Current plan" description="New workspaces start with free usage. Upgrade when your prompt, project, or competitor limits need to grow." action={<CreditCard className="h-4 w-4 text-primary" />} />
        <CardContent className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-4">
            <Metric label="Plan" value={sub?.plan ?? "none"} />
            <Metric label="Status" value={sub?.status ?? "missing"} />
            <Metric label="Projects" value={`${sub?.project_limit ?? 0}`} />
            <Metric label="Team seats" value={`${sub?.team_member_limit ?? 0}`} />
          </div>
          <div>
            <div className="mb-2 flex justify-between text-sm">
              <span>Monthly prompt usage</span>
              <span>{sub?.monthly_prompt_used ?? 0}/{sub?.monthly_prompt_limit ?? 0} · {percent(usage)}</span>
            </div>
            <div className="h-2 rounded-full bg-muted">
              <div className="h-2 rounded-full bg-primary" style={{ width: `${Math.min(usage * 100, 100)}%` }} />
            </div>
          </div>
        </CardContent>
      </Card>
      <Card>
        <CardHeader title="Notification add-ons" description="WhatsApp notifications are optional and billed at ₹1 for each selected notification service type." action={<MessageCircle className="h-4 w-4 text-primary" />} />
        <CardContent>
          <button type="button" onClick={() => setWhatsapp((value) => !value)} className="flex w-full items-center justify-between rounded-md bg-muted/60 p-4 text-left transition hover:bg-muted">
            <span>
              <span className="block font-medium">WhatsApp updates</span>
              <span className="text-sm text-muted-foreground">Queue status, billing alerts, trust score changes, and critical hallucinations.</span>
            </span>
            <span className={`flex h-6 w-6 items-center justify-center rounded border ${whatsapp ? "border-primary bg-primary text-primary-foreground" : "border-border"}`}>
              {whatsapp ? <Check className="h-4 w-4" /> : null}
            </span>
          </button>
        </CardContent>
      </Card>
      <div className="grid gap-4 xl:grid-cols-4">
        {plans.map((plan) => (
          <Card key={plan.key} className={plan.key === sub?.plan ? "border-primary" : ""}>
            <CardHeader title={plan.name} description={plan.price} action={plan.key === sub?.plan ? <Check className="h-4 w-4 text-primary" /> : <Bell className="h-4 w-4 text-primary" />} />
            <CardContent className="space-y-4">
              <p className="text-sm font-medium">{plan.prompts}</p>
              <div className="space-y-2 text-sm text-muted-foreground">
                {plan.features.map((feature) => <p key={feature}>{feature}</p>)}
              </div>
              <Button className="w-full" disabled={checkout.isPending || plan.key === sub?.plan} onClick={() => checkout.mutate(plan.key)}>
                {plan.key === sub?.plan ? "Current plan" : "Upgrade"}
              </Button>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}

function Metric({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-md bg-muted/60 p-3">
      <p className="text-xs text-muted-foreground">{label}</p>
      <p className="mt-1 text-lg font-semibold capitalize">{value}</p>
    </div>
  );
}
