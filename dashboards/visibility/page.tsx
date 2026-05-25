import { Card } from "@/components/ui/card";

export default function VisibilityDashboard() {
  return (
    <>
      <h1 style={{ fontSize: "1.5rem", marginBottom: "1.5rem" }}>Visibility</h1>
      <div style={{ display: "grid", gap: "1rem", gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))" }}>
        <Card title="Mention rate">—</Card>
        <Card title="Share of voice">—</Card>
        <Card title="LLM coverage">—</Card>
      </div>
    </>
  );
}
