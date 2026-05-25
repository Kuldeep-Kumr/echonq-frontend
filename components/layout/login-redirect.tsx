"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { tokenStore } from "@/lib/auth/token-store";

export function LoginRedirect() {
  const router = useRouter();

  useEffect(() => {
    if (tokenStore.get()) router.replace("/dashboard");
  }, [router]);

  return null;
}
