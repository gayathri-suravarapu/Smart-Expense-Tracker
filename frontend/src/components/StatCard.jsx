function StatCard({ title, amount, icon, color, subtitle }) {
  return (
    <div className="stat-card">
      <div className="stat-card-top">
        <span>{title}</span>
        <div className={`stat-icon ${color}`}>
          {icon}
        </div>
      </div>

      <h2>₹{Number(amount).toLocaleString("en-IN")}</h2>

      <p>{subtitle}</p>
    </div>
  );
}

export default StatCard;