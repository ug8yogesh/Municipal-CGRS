function StatusBadge({ status }) {
  const normalized = (status || "").toLowerCase().replace(/\s+/g, "-");

  return <span className={`badge badge-${normalized}`}>{status}</span>;
}

export default StatusBadge;