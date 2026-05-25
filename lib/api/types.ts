export type ApiMeta = {
  trace_id?: string;
  request_id?: string;
  correlation_id?: string;
  organization_id?: string;
  project_id?: string;
  generated_at?: string;
  modules_loaded?: string[];
  modules_failed?: string[];
};

export type ApiResponse<T> = {
  success: boolean;
  data: T;
  message?: string | null;
  meta?: ApiMeta | null;
};

export type ApiErrorPayload = {
  code: string;
  message: string;
  details?: Record<string, unknown> | null;
  field_errors?: Array<{ field: string; message: string }>;
};

export type Paginated<T> = {
  data: T[];
  pagination?: {
    page: number;
    page_size: number;
    total: number;
    pages: number;
  };
  meta?: ApiMeta | null;
};

export type User = {
  id: string;
  email: string;
  full_name?: string | null;
  is_active?: boolean;
  is_super_admin?: boolean;
  admin_role?: "super_admin" | "support_admin" | "billing_admin" | "ops_admin" | "analyst" | null;
};

export type AuthTokens = {
  access_token: string;
  token_type: string;
  expires_in?: number;
  refresh_token?: string | null;
  session_id?: string | null;
};

export type Organization = {
  id: string;
  name: string;
  slug?: string;
  website_url?: string | null;
  industry?: string | null;
  size?: string | null;
  country?: string | null;
  status?: string;
};

export type Project = {
  id: string;
  organization_id?: string;
  name: string;
  brand_name?: string;
  domain?: string | null;
  status?: string;
  created_at?: string;
};

export type ListEnvelope<T> = {
  items: T[];
  total: number;
  page: number;
  page_size: number;
  pages: number;
};

export type BffMeta = {
  generated_at: string;
  updated_at?: string | null;
  modules_loaded: string[];
  modules_failed: string[];
};

export type ProjectDashboard = Record<string, unknown> & {
  project: Project;
  meta?: BffMeta;
};

export type PageAggregate = Record<string, unknown> & {
  meta?: BffMeta;
};

export type JobStatus = "queued" | "running" | "completed" | "failed" | "retrying" | "cancelled";
export type JobType =
  | "prompt_run"
  | "hallucination_detection"
  | "citation_processing"
  | "trust_score_calculation"
  | "recommendation_generation"
  | "agent_profile_generation"
  | "crawler_event_processing"
  | "data_quality_run";

export type BackgroundJob = {
  id: string;
  organization_id?: string | null;
  project_id?: string | null;
  job_type: JobType | string;
  status: JobStatus;
  priority: "low" | "normal" | "high" | "critical";
  payload: Record<string, unknown>;
  output?: Record<string, unknown> | null;
  error_message?: string | null;
  attempt_count: number;
  max_attempts: number;
  scheduled_at: string;
  started_at?: string | null;
  completed_at?: string | null;
  created_at: string;
  updated_at: string;
};

export type Subscription = {
  id: string;
  organization_id: string;
  plan: "starter" | "growth" | "scale" | "enterprise";
  status: "active" | "trialing" | "past_due" | "cancelled";
  monthly_prompt_limit: number;
  monthly_prompt_used: number;
  project_limit: number;
  competitor_limit: number;
  team_member_limit: number;
  renews_at?: string | null;
};

export type CheckoutSession = {
  transaction_id?: string | null;
  checkout_url?: string | null;
  configured: boolean;
  message: string;
  amount_due_inr?: number;
  whatsapp_notification_fee_inr?: number;
  provider?: string | null;
  status?: string | null;
};

export type PlanPackage = {
  id: string;
  plan_key: string;
  display_name: string;
  description?: string | null;
  monthly_price?: string | number | null;
  yearly_price?: string | number | null;
  is_active: boolean;
  is_public: boolean;
  sort_order: number;
  metadata?: Record<string, unknown> | null;
};

export type DiscountOffer = {
  id: string;
  code: string;
  name: string;
  description?: string | null;
  percentage: string | number;
  applies_to_all_users: boolean;
  organization_id?: string | null;
  plan_key?: string | null;
  starts_at?: string | null;
  ends_at?: string | null;
  target_user_ids?: string[];
  target_batch_ids?: string[];
  is_active: boolean;
};
