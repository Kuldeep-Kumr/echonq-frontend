import axios from "axios";
import type { ApiErrorPayload } from "./types";

export class ApiClientError extends Error {
  status?: number;
  code: string;
  details?: Record<string, unknown> | null;

  constructor(message: string, options: { status?: number; code?: string; details?: Record<string, unknown> | null } = {}) {
    super(message);
    this.name = "ApiClientError";
    this.status = options.status;
    this.code = options.code ?? "api_error";
    this.details = options.details;
  }
}

export function normalizeApiError(error: unknown): ApiClientError {
  if (error instanceof ApiClientError) return error;
  if (axios.isAxiosError(error)) {
    const payload = error.response?.data as { error?: ApiErrorPayload; detail?: string } | undefined;
    const apiError = payload?.error;
    return new ApiClientError(apiError?.message ?? payload?.detail ?? error.message, {
      status: error.response?.status,
      code: apiError?.code ?? "http_error",
      details: apiError?.details,
    });
  }
  if (error instanceof Error) return new ApiClientError(error.message);
  return new ApiClientError("Unexpected API error");
}
