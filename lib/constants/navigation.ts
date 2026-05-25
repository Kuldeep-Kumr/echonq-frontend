import {
  Activity,
  BadgeCheck,
  BarChart3,
  Bot,
  Brain,
  BriefcaseBusiness,
  Building2,
  ClipboardList,
  FileText,
  Gauge,
  Globe2,
  Library,
  Lightbulb,
  Network,
  ShieldAlert,
  Sparkles,
  Users,
  WalletCards,
} from "lucide-react";

export const projectNav = [
  { label: "Overview", href: "", icon: Gauge },
  { label: "AI Visibility", href: "visibility", icon: BarChart3 },
  { label: "Trust Score", href: "trust", icon: BadgeCheck },
  { label: "Hallucinations", href: "hallucinations", icon: ShieldAlert },
  { label: "GEO Recommendations", href: "recommendations", icon: Lightbulb },
  { label: "Citations", href: "citations", icon: Globe2 },
  { label: "Crawler Analytics", href: "crawler", icon: Bot },
  { label: "Agent Profiles", href: "agent-profiles", icon: Brain },
  { label: "Knowledge Base", href: "knowledge-base", icon: Library },
  { label: "Competitive Intel", href: "competitive", icon: Network },
  { label: "Reputation", href: "reputation", icon: Sparkles },
  { label: "Reports", href: "reports", icon: FileText },
  { label: "Billing", href: "settings", icon: WalletCards },
];

export const adminNav = [
  { label: "Overview", href: "/admin/overview", icon: Activity },
  { label: "Users", href: "/admin/users", icon: Users },
  { label: "Organizations", href: "/admin/organizations", icon: Building2 },
  { label: "Billing", href: "/admin/billing", icon: WalletCards },
  { label: "Providers", href: "/admin/providers", icon: Bot },
  { label: "Jobs", href: "/admin/jobs", icon: ClipboardList },
  { label: "System", href: "/admin/system", icon: BriefcaseBusiness },
];

export const topSearchItems = [
  "visibility by model",
  "trust score weaknesses",
  "critical hallucinations",
  "crawler bot traffic",
  "agent profile readiness",
  "competitive gaps",
  "reputation risks",
  "admin system health",
];
