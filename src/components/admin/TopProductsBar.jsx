"use client";

import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  Cell,
} from "recharts";

const COLORS = ["#4a2e15", "#8a541d", "#b8763e", "#d89254", "#e8a866"];

export default function TopProductsBar({ data }) {
  if (!data?.length) {
    return (
      <div className="admin-empty-state">
        <h3>Nicio comandă încă</h3>
        <p>Topul produselor va apărea după primele vânzări.</p>
      </div>
    );
  }

  return (
    <div style={{ width: "100%", height: 280 }}>
      <ResponsiveContainer>
        <BarChart data={data} layout="vertical" margin={{ top: 6, right: 20, left: 0, bottom: 0 }}>
          <XAxis
            type="number"
            stroke="var(--a-ink-muted)"
            fontSize={11}
            tickLine={false}
            axisLine={false}
          />
          <YAxis
            type="category"
            dataKey="name"
            stroke="var(--a-ink-soft)"
            fontSize={12}
            tickLine={false}
            axisLine={false}
            width={120}
          />
          <Tooltip
            cursor={{ fill: "var(--a-bg-soft)" }}
            contentStyle={{
              background: "var(--a-surface)",
              border: "1px solid var(--a-line-strong)",
              borderRadius: 10,
              fontSize: 13,
            }}
            formatter={(v) => [`${v} comenzi`, "Total"]}
          />
          <Bar dataKey="count" radius={[0, 6, 6, 0]}>
            {data.map((_, i) => (
              <Cell key={i} fill={COLORS[i % COLORS.length]} />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
