"use client";

import { RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";

export function ErrorState({ title = "Unable to load data", message, onRetry }: { title?: string; message?: string; onRetry?: () => void }) {
  return (
    <div className="rounded-lg border border-border bg-card p-8 text-center">
      <p className="text-base font-semibold">{title}</p>
      <p className="mx-auto mt-2 max-w-lg text-sm text-muted-foreground">{message ?? "The API request failed. Check your session and backend connection."}</p>
      {onRetry ? (
        <Button className="mt-5" onClick={onRetry}>
          <RefreshCw className="h-4 w-4" />
          Retry
        </Button>
      ) : null}
    </div>
  );
}
