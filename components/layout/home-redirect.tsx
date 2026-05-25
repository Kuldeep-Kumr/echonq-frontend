"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { tokenStore } from "@/lib/auth/token-store";

export function HomeRedirect() {
  const router = useRouter();
  const [hasToken, setHasToken] = useState(false);

  useEffect(() => {
    if (tokenStore.get()) {
      setHasToken(true);
      router.replace("/dashboard");
    }
  }, [router]);

  return hasToken ? null : null;
}
