import { Link } from "react-router-dom";

const priorityLabels = {
  3: "High (Faculty/Urgent)",
  2: "Medium (Exam/Assignment)",
  1: "Standard"
};

const priorityColors = {
  3: "#dc2626",
  2: "#d97706",
  1: "#2563eb"
};

export default function QueueItemCard({ item, index, position, leaving, onLeave }) {
  if (item.status === "served") {
    return (
      <div
        className="queue-item served"
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          padding: "16px",
          marginBottom: "12px",
          background: "#f0fdf4",
          borderRadius: "12px",
          border: "1px solid #bbf7d0",
          flexWrap: "wrap",
          gap: "12px"
        }}
      >
        <div>
          <h4 style={{ margin: "0 0 4px 0", color: "#14532d", fontSize: "15px" }}>
            {item.resourceName}
          </h4>
          <p style={{ margin: "0 0 4px 0", fontSize: "13px", color: "#166534" }}>
            Slot Booked:{" "}
            <strong>
              📅 {item.date || "Today"} at {item.time || "Scheduled"} ({item.duration || 1} hr)
            </strong>
          </p>
          <small style={{ color: "#15803d" }}>
            Status: Promoted from queue &amp; confirmed!
          </small>
        </div>
        <div>
          <Link
            to="/reservations"
            style={{
              display: "inline-block",
              padding: "7px 14px",
              background: "#16a34a",
              color: "white",
              textDecoration: "none",
              fontWeight: "bold",
              fontSize: "12px",
              borderRadius: "6px"
            }}
          >
            View Reservation →
          </Link>
        </div>
      </div>
    );
  }

  const itemId = item._id || item.id;
  const prioColor = priorityColors[item.priority] || "#2563eb";
  const dateTimeDisplay =
    item.date && item.time
      ? `📅 ${item.date} \u00A0|\u00A0 🕐 ${item.time} (${item.duration || 1} hr)`
      : "General waitlist";

  return (
    <div
      className="queue-item"
      style={{
        display: "flex",
        justifyContent: "space-between",
        alignItems: "center",
        padding: "18px",
        marginBottom: "14px",
        background: "white",
        borderRadius: "12px",
        border: "1px solid #e2ddf8",
        boxShadow: "0 2px 6px rgba(87,54,232,0.06)",
        flexWrap: "wrap",
        gap: "12px"
      }}
    >
      <div>
        <h3 style={{ margin: "0 0 6px 0", color: "#1e1b4b", fontSize: "16px" }}>
          {item.resourceName}
        </h3>
        <p style={{ margin: "0 0 6px 0", fontSize: "13px", color: "#5736e8", fontWeight: 600 }}>
          {dateTimeDisplay}
        </p>
        <p style={{ margin: "0 0 6px 0", fontSize: "13px", color: "#4b5563" }}>
          Purpose: <strong>{item.reason || "General Study"}</strong>
        </p>
        <small style={{ color: "#6b7280" }}>
          Priority:{" "}
          <span style={{ color: prioColor, fontWeight: "bold" }}>
            {priorityLabels[item.priority] || "Standard"}
          </span>{" "}
          &nbsp;|&nbsp; Requested:{" "}
          {new Date(item.createdAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
        </small>
      </div>
      <div style={{ textAlign: "right" }}>
        <span
          style={{
            display: "inline-block",
            padding: "6px 14px",
            background: "#eff6ff",
            color: "#2563eb",
            fontWeight: 800,
            borderRadius: "8px",
            fontSize: "14px",
            marginBottom: "8px",
            border: "1px solid #bfdbfe"
          }}
        >
          Queue Position: #{position ?? index + 1}
        </span>
        <br />
        <button
          type="button"
          disabled={leaving}
          onClick={() => onLeave(itemId)}
          style={{
            background: "#fee2e2",
            color: "#dc2626",
            border: "1px solid #fecaca",
            padding: "6px 14px",
            borderRadius: "6px",
            fontSize: "12px",
            fontWeight: 600,
            cursor: "pointer"
          }}
        >
          {leaving ? "Leaving..." : "Leave Queue"}
        </button>
      </div>
    </div>
  );
}
