"use client";

import { FormEvent, useState } from "react";
import Link from "next/link";
import { useMutation } from "@tanstack/react-query";
import { Mail } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { endpoints } from "@/lib/api/endpoints";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const mutation = useMutation({ mutationFn: endpoints.auth.forgotPassword });

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    mutation.mutate({ email });
  }

  return (
    <main className="auth-surface grid min-h-screen place-items-center px-4">
      <form className="w-full max-w-md rounded-lg border border-border bg-card/92 p-6 shadow-soft" onSubmit={submit}>
        <div className="mb-6 flex items-center gap-3">
          <span className="flex h-10 w-10 items-center justify-center rounded-md bg-primary text-primary-foreground">
            <Mail className="h-5 w-5" />
          </span>
          <div>
            <h1 className="text-xl font-semibold">Reset password</h1>
            <p className="text-sm text-muted-foreground">We will email a reset link if the account exists.</p>
          </div>
        </div>
        <label className="block text-sm">
          <span className="mb-1 block text-muted-foreground">Email</span>
          <Input type="email" value={email} onChange={(event) => setEmail(event.target.value)} required />
        </label>
        {mutation.isSuccess ? <p className="mt-3 text-sm text-primary">Check your email for the reset link.</p> : null}
        {mutation.isError ? <p className="mt-3 text-sm text-destructive">{(mutation.error as Error).message}</p> : null}
        <Button className="mt-5 w-full" disabled={mutation.isPending}>
          {mutation.isPending ? "Sending..." : "Send reset link"}
        </Button>
        <Link href="/login" className="mt-4 block text-center text-sm text-primary">
          Back to sign in
        </Link>
      </form>
    </main>
  );
}
