"use client";

import { Area, AreaChart, Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";

export function TrendChart({ data = [], mode = "area" }: { data?: Array<Record<string, string | number>>; mode?: "area" | "bar" }) {
  if (!data.length) {
    return (
      <div className="grid h-72 w-full place-items-center rounded-md border border-dashed border-border text-center">
        <div>
          <p className="text-sm font-medium">No trend data yet</p>
          <p className="mt-1 text-xs text-muted-foreground">Run and complete scans before a chart is shown.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="h-72 w-full">
      <ResponsiveContainer width="100%" height="100%">
        {mode === "area" ? (
          <AreaChart data={data}>
            <defs>
              <linearGradient id="visibilityFill" x1="0" x2="0" y1="0" y2="1">
                <stop offset="0%" stopColor="#14b8a6" stopOpacity={0.34} />
                <stop offset="100%" stopColor="#14b8a6" stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
            <XAxis dataKey="label" stroke="hsl(var(--muted-foreground))" tickLine={false} axisLine={false} />
            <YAxis stroke="hsl(var(--muted-foreground))" tickLine={false} axisLine={false} />
            <Tooltip contentStyle={{ background: "hsl(var(--card))", border: "1px solid hsl(var(--border))", borderRadius: 8 }} />
            <Area type="monotone" dataKey={data.some((item) => "revenue" in item) ? "revenue" : "visibility"} stroke="#14b8a6" fill="url(#visibilityFill)" strokeWidth={2} />
            <Area type="monotone" dataKey={data.some((item) => "profit" in item) ? "profit" : "trust"} stroke="#6366f1" fill="transparent" strokeWidth={2} />
            {data.some((item) => "users" in item) ? <Area type="monotone" dataKey="users" stroke="#f59e0b" fill="transparent" strokeWidth={2} /> : null}
          </AreaChart>
        ) : (
          <BarChart data={data}>
            <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
            <XAxis dataKey="label" stroke="hsl(var(--muted-foreground))" tickLine={false} axisLine={false} />
            <YAxis stroke="hsl(var(--muted-foreground))" tickLine={false} axisLine={false} />
            <Tooltip contentStyle={{ background: "hsl(var(--card))", border: "1px solid hsl(var(--border))", borderRadius: 8 }} />
            <Bar dataKey="citations" fill="#0f766e" radius={[4, 4, 0, 0]} />
          </BarChart>
        )}
      </ResponsiveContainer>
    </div>
  );
}
