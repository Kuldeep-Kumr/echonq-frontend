import axios, { type AxiosRequestConfig } from "axios";
import { tokenStore } from "@/lib/auth/token-store";
import { normalizeApiError } from "./errors";
import type { ApiResponse } from "./types";

export const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8000";

export const api = axios.create({
  baseURL: API_BASE_URL,
  headers: { "Content-Type": "application/json" },
  timeout: 20000,
});

api.interceptors.request.use((config) => {
  const token = tokenStore.get();
  if (token) config.headers.Authorization = `Bearer ${token}`;
  config.headers["X-Request-Id"] = crypto.randomUUID();
  return config;
});

api.interceptors.response.use(undefined, async (error) => {
  const method = error.config?.method?.toUpperCase();
  const retries = error.config?.__retries ?? 0;
  const safeToRetry = method === "GET" && retries < 1 && !error.response;
  if (safeToRetry) {
    error.config.__retries = retries + 1;
    return api.request(error.config);
  }
  throw normalizeApiError(error);
});

export async function request<T>(config: AxiosRequestConfig): Promise<T> {
  try {
    const response = await api.request<ApiResponse<T> | T>(config);
    const payload = response.data;
    if (payload && typeof payload === "object" && "success" in payload && "data" in payload) {
      return (payload as ApiResponse<T>).data;
    }
    return payload as T;
  } catch (error) {
    throw normalizeApiError(error);
  }
}
