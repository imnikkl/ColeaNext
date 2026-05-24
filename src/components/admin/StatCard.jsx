import { IconArrowUp, IconArrowDown } from "./Icons";

export default function StatCard({
  label,
  value,
  delta,
  deltaLabel,
  icon: Icon,
  featured = false,
}) {
  const dir = delta == null ? null : delta >= 0 ? "up" : "down";

  return (
    <div className={`admin-stat-card admin-reveal ${featured ? "is-featured" : ""}`}>
      <div className="admin-stat-head">
        <span className="admin-stat-label">{label}</span>
        {Icon && (
          <span className="admin-stat-icon">
            <Icon />
          </span>
        )}
      </div>
      <div className="admin-stat-value">{value}</div>
      <div className="admin-stat-foot">
        {dir && (
          <span className={`admin-stat-delta is-${dir}`}>
            {dir === "up" ? <IconArrowUp /> : <IconArrowDown />}
            {Math.abs(delta).toFixed(1)}% {deltaLabel || ""}
          </span>
        )}
      </div>
    </div>
  );
}
