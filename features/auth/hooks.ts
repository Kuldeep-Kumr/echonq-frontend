"use client";

import { useMutation, useQuery } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { endpoints } from "@/lib/api/endpoints";
import { useAuthStore } from "./auth-store";

function unwrapUser(payload: Awaited<ReturnType<typeof endpoints.auth.me>>) {
  if ("user" in payload && payload.user) return payload.user;
  return payload as import("@/lib/api/types").User;
}

export function useCurrentUser() {
  const token = useAuthStore((state) => state.token);
  const setUser = useAuthStore((state) => state.setUser);
  return useQuery({
    queryKey: ["auth", "me"],
    enabled: Boolean(token),
    queryFn: async () => {
      const user = unwrapUser(await endpoints.auth.me());
      setUser(user);
      return user;
    },
  });
}

export function useLogin(destination?: string) {
  const router = useRouter();
  const setSession = useAuthStore((state) => state.setSession);
  const setUser = useAuthStore((state) => state.setUser);
  return useMutation({
    mutationFn: endpoints.auth.login,
    onSuccess: async (tokens) => {
      setSession(tokens.access_token);
      const user = unwrapUser(await endpoints.auth.me());
      setUser(user);
      toast.success("Signed in");
      const isAdmin = Boolean(user.is_super_admin || user.admin_role);
      router.push(destination ?? (isAdmin ? "/admin/overview" : "/dashboard"));
    },
  });
}

export function useRegister() {
  const router = useRouter();
  const setSession = useAuthStore((state) => state.setSession);
  return useMutation({
    mutationFn: endpoints.auth.register,
    onSuccess: (tokens) => {
      setSession(tokens.access_token);
      toast.success("Account created");
      router.push("/dashboard");
    },
  });
}
