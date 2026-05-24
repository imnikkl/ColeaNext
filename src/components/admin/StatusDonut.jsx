"use client";

import { ResponsiveContainer, PieChart, Pie, Cell, Tooltip } from "recharts";

const COLORS = {
  Nouă: "#4a6b8a",
  Noua: "#4a6b8a",
  Confirmată: "#b8763e",
  Confirmata: "#b8763e",
  "În livrare": "#c98b2a",
  "In livrare": "#c98b2a",
  Finalizată: "#5a7a3a",
  Finalizata: "#5a7a3a",
  Anulată: "#b14a36",
  Anulata: "#b14a36",
};

export default function StatusDonut({ data }) {
  const total = data.reduce((s, d) => s + d.value, 0);

  return (
    <div style={{ display: "flex", gap: 24, alignItems: "center", flexWrap: "wrap" }}>
      <div style={{ width: 200, height: 200, position: "relative" }}>
        <ResponsiveContainer>
          <PieChart>
            <Pie
              data={data}
              dataKey="value"
              nameKey="name"
              innerRadius={62}
              outerRadius={92}
              paddingAngle={2}
              strokeWidth={0}
            >
              {data.map((entry) => (
                <Cell key={entry.name} fill={COLORS[entry.name] || "#8b7d6c"} />
              ))}
            </Pie>
            <Tooltip
              contentStyle={{
                background: "var(--a-surface)",
                border: "1px solid var(--a-line-strong)",
                borderRadius: 10,
                fontSize: 13,
              }}
              formatter={(v, name) => [`${v} comenzi`, name]}
            />
          </PieChart>
        </ResponsiveContainer>
        <div
          style={{
            position: "absolute",
            inset: 0,
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            pointerEvents: "none",
          }}
        >
          <div style={{ fontFamily: "var(--a-font-display)", fontSize: 32, lineHeight: 1, color: "var(--a-ink)" }}>
            {total}
          </div>
          <div style={{ fontSize: 11, letterSpacing: "0.18em", textTransform: "uppercase", color: "var(--a-ink-muted)", marginTop: 4 }}>
            Comenzi
          </div>
        </div>
      </div>

      <div style={{ flex: 1, minWidth: 180, display: "flex", flexDirection: "column", gap: 10 }}>
        {data.map((d) => (
          <div key={d.name} style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <span
              style={{
                width: 10,
                height: 10,
                borderRadius: 3,
                background: COLORS[d.name] || "#8b7d6c",
                flexShrink: 0,
              }}
            />
            <span style={{ fontSize: 13.5, flex: 1, color: "var(--a-ink-soft)" }}>{d.name}</span>
            <span style={{ fontFamily: "var(--a-font-display)", fontSize: 16, color: "var(--a-ink)" }}>{d.value}</span>
            <span style={{ fontSize: 12, color: "var(--a-ink-muted)", minWidth: 38, textAlign: "right" }}>
              {total ? Math.round((d.value / total) * 100) : 0}%
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
