"use client";

import { FormEvent, useState } from "react";
import { Suspense } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useMutation } from "@tanstack/react-query";
import { LockKeyhole } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { endpoints } from "@/lib/api/endpoints";

export default function ResetPasswordPage() {
  return (
    <Suspense fallback={null}>
      <ResetPasswordForm />
    </Suspense>
  );
}

function ResetPasswordForm() {
  const params = useSearchParams();
  const [password, setPassword] = useState("");
  const token = params.get("token") ?? "";
  const mutation = useMutation({ mutationFn: endpoints.auth.resetPassword });

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    mutation.mutate({ token, password });
  }

  return (
    <main className="auth-surface grid min-h-screen place-items-center px-4">
      <form className="w-full max-w-md rounded-lg border border-border bg-card/92 p-6 shadow-soft" onSubmit={submit}>
        <div className="mb-6 flex items-center gap-3">
          <span className="flex h-10 w-10 items-center justify-center rounded-md bg-primary text-primary-foreground">
            <LockKeyhole className="h-5 w-5" />
          </span>
          <div>
            <h1 className="text-xl font-semibold">Choose a new password</h1>
            <p className="text-sm text-muted-foreground">Your reset link expires after 30 minutes.</p>
          </div>
        </div>
        <label className="block text-sm">
          <span className="mb-1 block text-muted-foreground">New password</span>
          <Input type="password" value={password} onChange={(event) => setPassword(event.target.value)} minLength={8} required />
        </label>
        {mutation.isSuccess ? <p className="mt-3 text-sm text-primary">Password updated. You can sign in now.</p> : null}
        {mutation.isError ? <p className="mt-3 text-sm text-destructive">{(mutation.error as Error).message}</p> : null}
        <Button className="mt-5 w-full" disabled={mutation.isPending || !token}>
          {mutation.isPending ? "Updating..." : "Update password"}
        </Button>
        <Link href="/login" className="mt-4 block text-center text-sm text-primary">
          Back to sign in
        </Link>
      </form>
    </main>
  );
}
