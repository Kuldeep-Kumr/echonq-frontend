import Link from "next/link";
import { ArrowRight, BarChart3, Bot, CheckCircle2, Database, Radar, ShieldCheck, Sparkles, type LucideIcon } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { HomeRedirect } from "@/components/layout/home-redirect";

export default function HomePage() {
  const capabilities: Array<[string, string, LucideIcon]> = [
    ["AI visibility tracking", "Measure whether AI systems find, mention, and recommend the business.", Radar],
    ["Prompt monitoring", "Run monitored prompt sets across model providers through provider abstractions.", Bot],
    ["Citation and trust", "Track cited domains, truth sources, hallucination risk, and machine trust score.", ShieldCheck],
    ["GEO recommendations", "Turn missing schema, weak sources, and retrieval gaps into prioritized work.", Sparkles],
  ];

  return (
    <main className="min-h-screen bg-background text-foreground">
      <HomeRedirect />
      <section className="border-b border-border bg-[radial-gradient(circle_at_top_left,rgba(20,184,166,0.18),transparent_34%),linear-gradient(135deg,hsl(var(--background)),hsl(var(--card)))]">
        <div className="mx-auto grid min-h-[88vh] max-w-7xl content-center gap-10 px-6 py-16 lg:grid-cols-[1.05fr_0.95fr] lg:px-8">
          <div className="max-w-3xl">
            <p className="text-xs font-semibold uppercase tracking-[0.35em] text-primary">EchoNQ Infrastructure</p>
            <h1 className="mt-5 text-4xl font-semibold tracking-normal sm:text-6xl">AI discoverability infrastructure for modern businesses</h1>
            <p className="mt-6 max-w-2xl text-base leading-7 text-muted-foreground">
              EchoNQ helps teams understand how AI systems discover, trust, cite, and recommend their business across the agentic web.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href="/register" className="inline-flex h-10 items-center justify-center gap-2 rounded-md bg-primary px-4 text-sm font-medium text-primary-foreground shadow-sm transition hover:opacity-90">
                Start workspace <ArrowRight className="h-4 w-4" />
              </Link>
              <Link href="/login" className="inline-flex h-10 items-center justify-center rounded-md bg-muted px-4 text-sm font-medium text-foreground transition hover:bg-muted/80">
                Sign in
              </Link>
            </div>
          </div>
          <div className="grid content-center gap-4">
            {([
              ["Visibility", "Prompt runs, model coverage, and share of voice", BarChart3],
              ["Truth layer", "Verified facts, source conflicts, and approval workflows", Database],
              ["Operations", "Queued scans, provider routing, and admin health", CheckCircle2],
            ] as Array<[string, string, LucideIcon]>).map(([title, text, Icon]) => (
              <Card key={title}>
                <CardContent className="flex items-center gap-4 p-5">
                  <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-md bg-primary text-primary-foreground">
                    <Icon className="h-5 w-5" />
                  </span>
                  <span>
                    <span className="block font-semibold">{title}</span>
                    <span className="mt-1 block text-sm text-muted-foreground">{text}</span>
                  </span>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>
      <section className="mx-auto grid max-w-7xl gap-4 px-6 py-12 md:grid-cols-2 lg:grid-cols-4 lg:px-8">
        {capabilities.map(([title, text, Icon]) => (
          <Card key={title}>
            <CardContent className="p-5">
              <Icon className="h-5 w-5 text-primary" />
              <h2 className="mt-4 text-base font-semibold">{title}</h2>
              <p className="mt-2 text-sm leading-6 text-muted-foreground">{text}</p>
            </CardContent>
          </Card>
        ))}
      </section>
    </main>
  );
}
