import { getResourceIcon } from "../utils/format";

export default function ResourceCard({
  resource,
  isAdmin,
  deleting,
  onReserve,
  onJoinWaitlist,
  onEdit,
  onDelete
}) {
  const isMaintenance = resource.status === "Maintenance";
  const inUse = !isMaintenance && (resource.status === "Reserved" || resource.inUse);
  const resId = resource._id || resource.id;

  let displayStatus = "Available";
  let statusClass = "available";
  if (isMaintenance) {
    displayStatus = "Maintenance";
    statusClass = "maintenance";
  } else if (inUse) {
    displayStatus = resource.status === "Reserved" ? "Reserved" : "In Use";
    statusClass = "reserved";
  }

  return (
    <div className="resource-card">
      <div className="resource-card-top">
        <div className="resource-icon">{getResourceIcon(resource.category)}</div>
        <span className={`resource-status ${statusClass}`}>{displayStatus}</span>
      </div>

      <h2>{resource.name}</h2>
      <p className="resource-category">{resource.category}</p>
      <p className="resource-description">{resource.description || ""}</p>

      <div className="resource-details">
        <div className="resource-detail">
          <span>Location</span>
          <strong>{resource.location}</strong>
        </div>
        <div className="resource-detail">
          <span>Resource ID</span>
          <strong>RES-{resource.legacyId || resource.id || "0"}</strong>
        </div>
      </div>

      <div className="resource-actions" style={{ flexWrap: "wrap" }}>
        {isMaintenance ? (
          <button
            type="button"
            className="reserve-btn disabled"
            disabled
            style={{ opacity: 0.6, cursor: "not-allowed" }}
          >
            Under Maintenance
          </button>
        ) : inUse ? (
          <>
            <button type="button" className="reserve-btn" onClick={() => onReserve(resId)}>
              Reserve Next Slot
            </button>
            <button
              type="button"
              className="reserve-btn"
              style={{
                background: "#f3f0ff",
                color: "#5736e8",
                border: "1px solid #c4b5fd"
              }}
              onClick={() => onJoinWaitlist(resId)}
            >
              ⏳ Join Waitlist
            </button>
          </>
        ) : (
          <button type="button" className="reserve-btn" onClick={() => onReserve(resId)}>
            Reserve
          </button>
        )}

        {isAdmin && (
          <>
            <button type="button" className="edit-btn" onClick={() => onEdit(resource)}>
              Edit
            </button>
            <button
              type="button"
              className="delete-btn"
              disabled={deleting}
              onClick={() => onDelete(resId)}
            >
              {deleting ? "Deleting..." : "Delete"}
            </button>
          </>
        )}
      </div>
    </div>
  );
}
