import { Info } from "lucide-react";
import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { cn } from "@/lib/utils/cn";

function progressWidth(value: string | number) {
  if (typeof value === "number") return Math.max(0, Math.min(value, 100));
  const numeric = Number(String(value).replace(/[^0-9.-]/g, ""));
  if (!Number.isFinite(numeric) || numeric <= 0) return 0;
  return Math.min(numeric, 100);
}

export function ScoreCard({ label, value, helper, tone = "success", info, href }: { label: string; value: string | number; helper?: string; tone?: "success" | "warning" | "danger" | "info"; info?: string; href?: string }) {
  const width = progressWidth(value);
  const content = (
    <Card className={cn("p-5 transition hover:border-primary/50", href ? "cursor-pointer ring-0" : "")}>
      <div className="flex items-start justify-between gap-4">
        <div className="flex min-w-0 items-center gap-2">
          <p className="truncate text-sm text-muted-foreground">{label}</p>
          {info ? (
            <span className="group relative inline-flex">
              <Info className="h-3.5 w-3.5 text-muted-foreground" aria-label={`${label} definition`} />
              <span className="pointer-events-none absolute left-1/2 top-6 z-20 hidden w-64 -translate-x-1/2 rounded-md border border-border bg-popover p-3 text-xs leading-5 text-popover-foreground shadow-lg group-hover:block">
                {info}
              </span>
            </span>
          ) : null}
        </div>
        <Badge tone={tone}>{helper ?? "Live"}</Badge>
      </div>
      <div className="mt-5 flex items-end gap-3">
        <p className="text-3xl font-semibold tracking-normal">{value}</p>
        <div className="mb-2 h-2 flex-1 rounded-full bg-muted">
          <div
            className={cn("h-2 rounded-full", tone === "danger" ? "bg-red-500" : tone === "warning" ? "bg-amber-500" : "bg-primary")}
            style={{ width: `${width}%` }}
          />
        </div>
      </div>
    </Card>
  );
  if (!href) return content;
  return (
    <Link href={href} className="block focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background">
      {content}
    </Link>
  );
}
