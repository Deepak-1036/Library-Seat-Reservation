import { useCallback, useEffect, useState } from "react";
import { ErrorBanner, LoadingState } from "../components/StatusFeedback";
import TopHeaderShell from "../components/TopHeaderShell";
import api from "../services/api";
import { formatMinutesToTime, getResourceIcon, parseTimeToMinutes } from "../utils/format";
import "../styles/history.css";

export default function HistoryPage() {
  const [records, setRecords] = useState([]);
  const [filter, setFilter] = useState("all");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadHistory = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const res = await api.reservations.getAll({ mine: "true" });
      const list = res.data || [];
      setRecords(list.filter((r) => r.status === "completed" || r.status === "cancelled"));
    } catch (err) {
      setError(err.message || "Failed to load reservation history.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadHistory();
  }, [loadHistory]);

  const filtered = records.filter((r) => filter === "all" || r.status === filter);

  return (
    <TopHeaderShell pageClass="page-history" mainClassName="main-content history-page">
      <div className="history-page-header">
        <span className="history-page-label">ACTIVITY</span>
        <h1>Reservation History</h1>
        <p>View your previous library seat and resource reservations.</p>
      </div>

      <ErrorBanner message={error} onRetry={loadHistory} />

      <section className="history-filter-card">
        <div className="history-filter-info">
          <span className="filter-icon">🕘</span>
          <div>
            <span className="card-label">RESERVATION RECORDS</span>
            <h2>Your Activity</h2>
          </div>
        </div>

        <div className="history-filter">
          <label htmlFor="historyFilter">Filter</label>
          <select
            id="historyFilter"
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
          >
            <option value="all">All Reservations</option>
            <option value="completed">Completed</option>
            <option value="cancelled">Cancelled</option>
          </select>
        </div>
      </section>

      <section className="history-card">
        <div className="history-card-header">
          <div>
            <span className="card-label">PAST RESERVATIONS</span>
            <h2>Reservation Records</h2>
          </div>
        </div>

        <div className="history-list" id="historyList">
          {loading ? (
            <LoadingState message="Loading reservation history..." />
          ) : filtered.length === 0 ? (
            <div className="history-empty" id="historyEmpty" style={{ display: "block" }}>
              <span>🕘</span>
              <h3>No reservations found</h3>
              <p>
                {records.length === 0
                  ? "You do not have any past reservations yet."
                  : "No records match the selected filter."}
              </p>
            </div>
          ) : (
            filtered.map((item) => {
              const startM = parseTimeToMinutes(item.time);
              const endM = startM + (Number(item.duration) || 1) * 60;
              const timeSpan = `${item.time} – ${formatMinutesToTime(endM)}`;
              const statusClass = item.status === "completed" ? "completed" : "cancelled";
              const statusLabel = item.status === "completed" ? "Completed" : "Cancelled";

              return (
                <div
                  key={item._id || item.id}
                  className="history-item"
                  data-status={item.status}
                >
                  <div className="history-icon">{getResourceIcon(item.category)}</div>
                  <div className="history-details">
                    <h3>
                      {item.resourceName} ({item.location})
                    </h3>
                    <p>📅 {item.date}</p>
                    <span>
                      🕐 {timeSpan} ({item.duration || 1} hr)
                    </span>
                  </div>
                  <span className={`history-status ${statusClass}`}>{statusLabel}</span>
                </div>
              );
            })
          )}
        </div>
      </section>

      <footer className="history-footer">
        <span>Library Seat &amp; Resource Reservation</span>
        <strong>•</strong>
        <span>Reservation History</span>
      </footer>
    </TopHeaderShell>
  );
}
