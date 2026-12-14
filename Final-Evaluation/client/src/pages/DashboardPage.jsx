import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import DashboardShell from "../components/DashboardShell";
import StatCard from "../components/StatCard";
import { ErrorBanner, LoadingState } from "../components/StatusFeedback";
import { useAuth } from "../context/AuthContext";
import api from "../services/api";
import { formatMinutesToTime, getResourceIcon, parseTimeToMinutes } from "../utils/format";
import "../styles/dashboard.css";

export default function DashboardPage() {
  const { user, refreshUnreadCount } = useAuth();
  const [reservations, setReservations] = useState([]);
  const [queueItems, setQueueItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadDashboardData = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const [resData, queueData] = await Promise.all([
        api.reservations.getAll({ mine: "true" }),
        api.queue.getAll({ mine: "true" })
      ]);
      setReservations(resData.data || []);
      setQueueItems(queueData.data || []);
      refreshUnreadCount();
    } catch (err) {
      setError(err.message || "Failed to load dashboard data from server.");
    } finally {
      setLoading(false);
    }
  }, [refreshUnreadCount]);

  useEffect(() => {
    loadDashboardData();
  }, [loadDashboardData]);

  const active = reservations.filter((r) => r.status === "active");
  const completed = reservations.filter((r) => r.status === "completed");
  const waitingQueue = queueItems.filter((q) => q.status === "waiting");
  const waitingPositions = waitingQueue
    .map((q) => q.position)
    .filter((p) => typeof p === "number");
  const queueSummary =
    waitingQueue.length === 0
      ? "—"
      : waitingPositions.length > 0
      ? `#${Math.min(...waitingPositions)}`
      : `#${waitingQueue.length}`;

  return (
    <DashboardShell pageClass="page-dashboard" showRoleBadge>
      <section className="welcome-section">
        <div>
          <p className="dashboard-label">{(user?.role || "student").toUpperCase()} DASHBOARD</p>
          <h1>
            Welcome back, <span id="welcomeName">{user?.name || "Student"}</span>!
          </h1>
          <p>Manage your library reservations and resources from one place.</p>
        </div>
        <Link to="/resources" className="reserve-button">
          + Make a Reservation
        </Link>
      </section>

      <ErrorBanner message={error} onRetry={loadDashboardData} />

      <section className="stats-grid">
        <StatCard
          icon="📅"
          colorClass="purple"
          label="Active Reservations"
          value={loading ? "..." : active.length}
        />
        <StatCard
          icon="📚"
          colorClass="blue"
          label="Resources Reserved"
          value={loading ? "..." : reservations.length}
        />
        <StatCard
          icon="⏳"
          colorClass="orange"
          label="Queue Position"
          value={loading ? "..." : queueSummary}
        />
        <StatCard
          icon="🕘"
          colorClass="green"
          label="Completed"
          value={loading ? "..." : completed.length}
        />
      </section>

      <section className="dashboard-grid">
        <div className="dashboard-card">
          <div className="card-heading">
            <div>
              <h2>Upcoming Reservations</h2>
              <p>Your next library bookings</p>
            </div>
            <Link to="/reservations">View All</Link>
          </div>

          <div id="upcomingReservations" className="reservation-list">
            {loading ? (
              <LoadingState message="Loading upcoming reservations..." />
            ) : active.length === 0 ? (
              <div className="empty-state">
                <div>📅</div>
                <h3>No upcoming reservations</h3>
                <p>Reserve a seat or resource to see it here.</p>
                <Link to="/resources" className="small-button">
                  Browse Resources
                </Link>
              </div>
            ) : (
              active.map((res) => {
                  const startM = parseTimeToMinutes(res.time);
                  const endM = startM + Number(res.duration) * 60;
                  const timeSpan = `${res.time} – ${formatMinutesToTime(endM)}`;

                  return (
                    <div
                      key={res._id || res.id}
                      className="dashboard-reservation-item"
                      style={{
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "space-between",
                        padding: "12px 14px",
                        marginBottom: "10px",
                        background: "#f9f8fe",
                        borderRadius: "8px",
                        border: "1px solid #ebe7f7"
                      }}
                    >
                      <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
                        <span style={{ fontSize: "24px" }}>{getResourceIcon(res.category)}</span>
                        <div>
                          <strong style={{ display: "block", color: "#252548", fontSize: "14px" }}>
                            {res.resourceName}
                          </strong>
                          <small style={{ color: "#77778c", fontSize: "12px" }}>
                            📅 {res.date} &nbsp;|&nbsp; 🕐 {timeSpan} &nbsp;|&nbsp; 📍 {res.location}
                          </small>
                        </div>
                      </div>
                      <Link
                        to="/reservations"
                        style={{
                          color: "#5736e8",
                          textDecoration: "none",
                          fontSize: "12px",
                          fontWeight: "bold"
                        }}
                      >
                        Manage →
                      </Link>
                    </div>
                  );
                })
            )}
          </div>
        </div>

        <div className="dashboard-card">
          <div className="card-heading">
            <div>
              <h2>Quick Actions</h2>
              <p>Frequently used options</p>
            </div>
          </div>

          <div className="quick-actions">
            <Link to="/resources" className="quick-action">
              <div className="quick-icon">🔎</div>
              <div>
                <strong>Browse Resources</strong>
                <p>Find available seats and resources</p>
              </div>
              <span>→</span>
            </Link>

            <Link to="/reservations" className="quick-action">
              <div className="quick-icon">📅</div>
              <div>
                <strong>My Reservations</strong>
                <p>Manage your bookings</p>
              </div>
              <span>→</span>
            </Link>

            <Link to="/queue" className="quick-action">
              <div className="quick-icon">⏳</div>
              <div>
                <strong>Check Queue</strong>
                <p>View your priority position</p>
              </div>
              <span>→</span>
            </Link>
          </div>
        </div>
      </section>

      <section className="dashboard-card resources-preview">
        <div className="card-heading">
          <div>
            <h2>Available Resources</h2>
            <p>Quickly find something to reserve</p>
          </div>
          <Link to="/resources">View All</Link>
        </div>

        <div className="resource-mini-grid">
          <div className="resource-mini-card">
            <div className="resource-icon">💺</div>
            <div>
              <h3>Study Seats</h3>
              <p>24 seats available</p>
            </div>
            <Link to="/resources">Reserve</Link>
          </div>

          <div className="resource-mini-card">
            <div className="resource-icon">💻</div>
            <div>
              <h3>Computer Lab</h3>
              <p>8 systems available</p>
            </div>
            <Link to="/resources">Reserve</Link>
          </div>

          <div className="resource-mini-card">
            <div className="resource-icon">📖</div>
            <div>
              <h3>Reference Books</h3>
              <p>15 available</p>
            </div>
            <Link to="/resources">Reserve</Link>
          </div>
        </div>
      </section>
    </DashboardShell>
  );
}
