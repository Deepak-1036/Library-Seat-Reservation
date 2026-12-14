export default function StatCard({
  cardClass = "stat-card",
  iconClass = "stat-icon",
  colorClass = "",
  icon,
  label,
  value
}) {
  return (
    <div className={cardClass}>
      <div className={`${iconClass} ${colorClass}`.trim()}>{icon}</div>
      <div>
        <p>{label}</p>
        <h2>{value}</h2>
      </div>
    </div>
  );
}
