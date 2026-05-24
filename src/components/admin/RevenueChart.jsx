"use client";

import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from "recharts";

export default function RevenueChart({ data }) {
  return (
    <div style={{ width: "100%", height: 280 }}>
      <ResponsiveContainer>
        <AreaChart data={data} margin={{ top: 8, right: 12, left: 0, bottom: 0 }}>
          <defs>
            <linearGradient id="rev-fill" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="var(--a-oak)" stopOpacity={0.35} />
              <stop offset="100%" stopColor="var(--a-oak)" stopOpacity={0} />
            </linearGradient>
          </defs>
          <CartesianGrid stroke="var(--a-line)" strokeDasharray="2 4" vertical={false} />
          <XAxis
            dataKey="day"
            stroke="var(--a-ink-muted)"
            fontSize={11}
            tickLine={false}
            axisLine={false}
            interval={Math.max(0, Math.floor(data.length / 8) - 1)}
          />
          <YAxis
            stroke="var(--a-ink-muted)"
            fontSize={11}
            tickLine={false}
            axisLine={false}
            tickFormatter={(v) => `${v}`}
            width={48}
          />
          <Tooltip
            contentStyle={{
              background: "var(--a-surface)",
              border: "1px solid var(--a-line-strong)",
              borderRadius: 10,
              fontFamily: "var(--a-font-ui)",
              fontSize: 13,
              color: "var(--a-ink)",
            }}
            labelStyle={{ color: "var(--a-ink-muted)", fontSize: 11, letterSpacing: "0.1em", textTransform: "uppercase", marginBottom: 4 }}
            formatter={(v) => [`${v} RON`, "Venituri"]}
          />
          <Area
            type="monotone"
            dataKey="revenue"
            stroke="var(--a-oak-deep)"
            strokeWidth={2}
            fill="url(#rev-fill)"
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}
