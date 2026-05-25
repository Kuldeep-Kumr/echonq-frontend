import type { Organization, PageAggregate, Project, ProjectDashboard, User } from "@/lib/api/types";

export const demoUser: User = {
  id: "demo-user",
  email: "admin@echonq.local",
  full_name: "EchoNQ Admin",
  is_super_admin: true,
  admin_role: "super_admin",
};

export const demoOrganization: Organization = {
  id: "demo-org",
  name: "Northstar Health",
  slug: "northstar-health",
  status: "active",
};

export const demoProject: Project = {
  id: "demo-project",
  organization_id: demoOrganization.id,
  name: "Northstar AI Discoverability",
  brand_name: "Northstar Health",
  domain: "northstar.health",
  status: "active",
  created_at: new Date().toISOString(),
};

export const demoDashboard: ProjectDashboard = {
  project: demoProject,
  visibility_overview: { visibility_score: 72, mention_rate: 0.64, total_runs: 1840 },
  trust_score: { score: 81, grade: "A-" },
  hallucination_summary: { total_reports: 14, open_reports: 5, critical_reports: 1 },
  recommendation_summary: { total: 38, open: 17, completed: 9 },
  citation_summary: { total_citations: 428, unique_domains: 86 },
  crawler_summary: { total_events: 18400, ai_bot_events: 3120 },
  agent_profile_summary: { total_profiles: 4, latest_profiles: [] },
  data_quality_summary: { has_issues: true },
  reputation_summary: { score: 78 },
  competitive_summary: { share_of_voice: 0.31 },
  latest_events: {
    total: 4,
    items: [
      { id: "1", event_type: "visibility.updated", created_at: new Date().toISOString() },
      { id: "2", event_type: "trust.calculated", created_at: new Date().toISOString() },
    ],
  },
  setup_recommendations: [
    { id: "r1", title: "Publish LLMs.txt", priority: "high", category: "machine_readability" },
    { id: "r2", title: "Resolve pricing inconsistency across citations", priority: "critical", category: "trust" },
  ],
  meta: { generated_at: new Date().toISOString(), modules_loaded: ["demo"], modules_failed: [] },
};

export const demoPage: PageAggregate = {
  ...demoDashboard,
  overview_cards: { overview: demoDashboard.visibility_overview },
  trend_summary: { mention_rate: 0.64, total_runs: 1840, trend_direction: "up", positive_count: 126, negative_count: 18 },
  model_breakdown: [
    { provider: "ChatGPT", mention_rate: 0.71, visibility_score: 76 },
    { provider: "Claude", mention_rate: 0.62, visibility_score: 70 },
    { provider: "Gemini", mention_rate: 0.58, visibility_score: 67 },
    { provider: "Perplexity", mention_rate: 0.74, visibility_score: 79 },
  ],
  latest_recommendations: demoDashboard.setup_recommendations,
  recommendations_by_priority: { critical: 3, high: 8, medium: 19, low: 8 },
  recommendations_by_category: { Trust: 8, Citations: 10, "Machine readability": 12, GEO: 8 },
  current_score: demoDashboard.trust_score,
  component_scores: {
    profile_completeness_score: 86,
    entity_consistency_score: 74,
    hallucination_score: 68,
    citation_score: 82,
    sentiment_score: 79,
    machine_readability_score: 71,
  },
  weakest_signals: [
    { signal_name: "Citation freshness", score: 58 },
    { signal_name: "Agent-readable profile depth", score: 62 },
  ],
  sentiment_breakdown: { positive: 62, neutral: 28, negative: 10, mixed: 6 },
};

export const trendData = [
  { label: "Mon", visibility: 58, trust: 72, citations: 120 },
  { label: "Tue", visibility: 61, trust: 74, citations: 138 },
  { label: "Wed", visibility: 66, trust: 76, citations: 152 },
  { label: "Thu", visibility: 64, trust: 79, citations: 160 },
  { label: "Fri", visibility: 72, trust: 81, citations: 184 },
];
