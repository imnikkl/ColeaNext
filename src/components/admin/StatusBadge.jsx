function slug(s) {
  return s
    ?.toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}

export default function StatusBadge({ status }) {
  const key = slug(status) || "neutral";
  // status-livrare matches "in-livrare"
  const cls = key.includes("livrare") ? "status-livrare" : `status-${key}`;
  return <span className={`admin-badge ${cls}`}>{status}</span>;
}
