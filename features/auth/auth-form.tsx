"use client";

import Link from "next/link";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { ArrowRight, Building2, ShieldCheck, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useLogin, useRegister } from "./hooks";

const baseSchema = z.object({
  full_name: z.string().optional(),
  email: z.string().email(),
  password: z.string(),
  organization_name: z.string().optional(),
});

type Values = z.infer<typeof baseSchema>;

export function AuthForm({ mode }: { mode: "login" | "register" }) {
  const login = useLogin();
  const registerMutation = useRegister();
  const schema = mode === "login" ? baseSchema.extend({ password: z.string().min(1) }) : baseSchema.extend({ password: z.string().min(8) });
  const form = useForm<Values>({
    resolver: zodResolver(schema),
    defaultValues: { email: "", password: "", full_name: "", organization_name: "" },
  });
  const mutation = mode === "login" ? login : registerMutation;

  return (
    <main className="auth-surface min-h-screen px-4 py-8">
      <section className="mx-auto grid min-h-[calc(100vh-4rem)] w-full max-w-6xl items-center gap-8 lg:grid-cols-[1.1fr_0.9fr]">
        <div className="animate-rise space-y-8">
          <Link href="/login" className="inline-flex items-center gap-3">
            <span className="flex h-11 w-11 items-center justify-center rounded-lg bg-primary text-primary-foreground shadow-soft">
              <ShieldCheck className="h-5 w-5" />
            </span>
            <span>
              <span className="block text-sm font-semibold">EchoNQ</span>
              <span className="block text-xs text-muted-foreground">AI discoverability infrastructure</span>
            </span>
          </Link>
          <div className="max-w-xl space-y-5">
            <div className="inline-flex items-center gap-2 rounded-full border border-border bg-card/75 px-3 py-1 text-xs text-muted-foreground shadow-soft backdrop-blur">
              <Sparkles className="h-3.5 w-3.5 text-primary" />
              {mode === "login" ? "One login for users and administrators" : "Business visibility workspace"}
            </div>
            <h1 className="text-balance text-4xl font-semibold tracking-normal text-foreground sm:text-5xl">
              {mode === "login" ? "Sign in to your AI discoverability workspace" : "Make your business discoverable by AI systems"}
            </h1>
            <p className="max-w-lg text-base text-muted-foreground">
              {mode === "login"
                ? "Administrators are routed to the admin dashboard automatically. Admin accounts are created only by code or database operations."
                : "Track visibility, citations, hallucinations, trust signals, GEO recommendations, and agent-ready profiles in one workspace."}
            </p>
          </div>
          <div className="grid max-w-xl gap-3 sm:grid-cols-3">
            {["Visibility", "Trust", "Citations"].map((item, index) => (
              <div key={item} className="animate-float rounded-md border border-border bg-card/80 p-4 shadow-soft backdrop-blur" style={{ animationDelay: `${index * 120}ms` }}>
                <p className="text-sm font-medium">{item}</p>
                <p className="mt-2 text-2xl font-semibold">{index === 0 ? "92" : index === 1 ? "81" : "428"}</p>
              </div>
            ))}
          </div>
        </div>
        <div className="animate-rise rounded-lg border border-border bg-card/92 p-6 shadow-soft backdrop-blur md:p-8">
          <div className="mb-7 flex items-center justify-between gap-4">
            <div>
              <h2 className="text-xl font-semibold">
                {mode === "login" ? "Sign in" : "Create workspace"}
              </h2>
              <p className="text-sm text-muted-foreground">
                {mode === "login" ? "Use your EchoNQ credentials to continue." : "Start with an organization and project-ready account."}
              </p>
            </div>
            {mode === "login" ? null : (
              <Link className="rounded-md border border-border px-3 py-2 text-sm text-muted-foreground transition hover:bg-muted hover:text-foreground" href="/login">
                Sign in
              </Link>
            )}
          </div>
          <form
            className="space-y-4"
            onSubmit={form.handleSubmit((values) => {
              if (mode === "login") {
                login.mutate({ email: values.email, password: values.password });
                return;
              }
              registerMutation.mutate({
                email: values.email,
                password: values.password,
                full_name: values.full_name || values.email.split("@")[0],
                organization_name: values.organization_name || undefined,
              });
            })}
          >
            {mode === "register" ? (
              <label className="block text-sm">
                <span className="mb-1 block text-muted-foreground">Full name</span>
                <Input {...form.register("full_name")} />
              </label>
            ) : null}
            {mode === "register" ? (
              <label className="block text-sm">
                <span className="mb-1 block text-muted-foreground">Organization name</span>
                <Input autoComplete="organization" {...form.register("organization_name")} />
              </label>
            ) : null}
            <label className="block text-sm">
              <span className="mb-1 block text-muted-foreground">Email</span>
              <Input type="email" autoComplete="email" {...form.register("email")} />
            </label>
            <label className="block text-sm">
              <span className="mb-1 block text-muted-foreground">Password</span>
              <Input type="password" autoComplete={mode === "login" ? "current-password" : "new-password"} {...form.register("password")} />
            </label>
            {mutation.isError ? <p className="text-sm text-destructive">{(mutation.error as Error).message}</p> : null}
            <Button className="w-full" disabled={mutation.isPending}>
              {mutation.isPending ? "Working..." : mode === "login" ? "Sign in" : "Create account"}
              <ArrowRight className="h-4 w-4" />
            </Button>
          </form>
          <p className="mt-6 text-center text-sm text-muted-foreground">
            {mode === "login" ? "Need an account? " : "Already have an account? "}
            <Link className="font-medium text-primary" href={mode === "login" ? "/register" : "/login"}>
              {mode === "login" ? "Register" : "Sign in"}
            </Link>
          </p>
          {mode === "login" ? (
            <p className="mt-3 text-center text-sm">
              <Link className="font-medium text-primary" href="/forgot-password">
                Forgot password?
              </Link>
            </p>
          ) : null}
          <div className="mt-6 flex items-center gap-2 rounded-md bg-muted/65 p-3 text-xs text-muted-foreground">
            <Building2 className="h-4 w-4 text-primary" />
            Tokens stay in browser storage only for API authorization and are never rendered in the UI.
          </div>
        </div>
      </section>
    </main>
  );
}
