import {
  capitalize,
  formatMinutesToTime,
  getResourceIcon,
  parseTimeToMinutes
} from "../utils/format";

function getStatusClass(status) {
  if (status === "active") return "status-active";
  if (status === "pending") return "status-pending";
  if (status === "completed") return "status-completed";
  return "status-cancelled";
}

export default function ReservationCard({ reservation, cancelling, onCancel }) {
  const canCancel = reservation.status === "active" || reservation.status === "pending";
  const startM = parseTimeToMinutes(reservation.time);
  const endM = startM + Number(reservation.duration) * 60;
  const timeDisplay = `${reservation.time} – ${formatMinutesToTime(endM)}`;
  const resId = reservation._id || reservation.id;

  return (
    <div className="reservation-card">
      <div className="reservation-icon">{getResourceIcon(reservation.category)}</div>
      <div className="reservation-main">
        <h2>{reservation.resourceName}</h2>
        <p className="category">{reservation.category}</p>
        <div className="reservation-details">
          <span>📅 {reservation.date}</span>
          <span>🕐 {timeDisplay}</span>
          <span>⏱ {reservation.duration} hour(s)</span>
          <span>📍 {reservation.location}</span>
        </div>
      </div>
      <div className="reservation-right">
        <span className={`reservation-status ${getStatusClass(reservation.status)}`}>
          {capitalize(reservation.status)}
        </span>
        {canCancel && (
          <button
            type="button"
            className="cancel-reservation-btn"
            disabled={cancelling}
            onClick={() => onCancel(resId)}
          >
            {cancelling ? "Cancelling..." : "Cancel"}
          </button>
        )}
      </div>
    </div>
  );
}
