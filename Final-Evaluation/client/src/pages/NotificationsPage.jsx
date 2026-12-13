import { useCallback, useEffect, useState } from "react";
import { ErrorBanner, LoadingState, SuccessBanner } from "../components/StatusFeedback";
import TopHeaderShell from "../components/TopHeaderShell";
import { useAuth } from "../context/AuthContext";
import api from "../services/api";
import "../styles/notifications.css";

export default function NotificationsPage() {
  const { setUnreadCount } = useAuth();
  const [notifications, setNotifications] = useState([]);
  const [localUnread, setLocalUnread] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [actionMsg, setActionMsg] = useState("");
  const [markingAll, setMarkingAll] = useState(false);
  const [markingId, setMarkingId] = useState(null);

  const loadNotifications = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const res = await api.users.getNotifications();
      const list = res.data || [];
      const count = res.unreadCount ?? list.filter((n) => !n.isRead).length;
      setNotifications(list);
      setLocalUnread(count);
      setUnreadCount(count);
    } catch (err) {
      setError(err.message || "Failed to load notifications.");
    } finally {
      setLoading(false);
    }
  }, [setUnreadCount]);

  useEffect(() => {
    loadNotifications();
  }, [loadNotifications]);

  const handleMarkAsRead = async (id) => {
    setMarkingId(id);
    setError("");
    setActionMsg("");
    try {
      await api.users.markNotificationRead(id);
      await loadNotifications();
    } catch (err) {
      setError(err.message || "Failed to mark notification as read.");
    } finally {
      setMarkingId(null);
    }
  };

  const handleMarkAllAsRead = async () => {
    setMarkingAll(true);
    setError("");
    setActionMsg("");
    try {
      await api.users.markAllNotificationsRead();
      setActionMsg("All notifications marked as read.");
      await loadNotifications();
    } catch (err) {
      setError(err.message || "Failed to mark all notifications as read.");
    } finally {
      setMarkingAll(false);
    }
  };

  return (
    <TopHeaderShell
      pageClass="page-notifications"
      mainClassName="main-content notifications-page"
    >
      <div className="notifications-page-header">
        <span className="notifications-page-label">UPDATES</span>
        <h1>Notifications</h1>
        <p>Stay updated with your reservations, queue requests and library activities.</p>
      </div>

      <ErrorBanner message={error} onRetry={loadNotifications} />
      <SuccessBanner message={actionMsg} onClose={() => setActionMsg("")} />

      <section className="notifications-toolbar">
        <div className="notification-summary">
          <span className="notification-summary-count" id="notificationCount">
            {localUnread}
          </span>
          <span>New Notifications</span>
        </div>

        <button
          type="button"
          className="mark-all-btn"
          disabled={markingAll || localUnread === 0}
          onClick={handleMarkAllAsRead}
        >
          {markingAll ? "Marking..." : "✓ Mark All as Read"}
        </button>
      </section>

      {loading ? (
        <LoadingState message="Loading notifications..." />
      ) : notifications.length === 0 ? (
        <div className="notifications-empty" id="notificationsEmpty" style={{ display: "block" }}>
          <div className="notifications-empty-icon">🔔</div>
          <h2>No Notifications</h2>
          <p>You are all caught up.</p>
        </div>
      ) : (
        <section className="notifications-list" id="notificationsList">
          {notifications.map((n) => {
            const id = n._id || n.id;
            const icon = n.type === "queue" ? "⏳" : n.type === "reservation" ? "✅" : "🔔";
            return (
              <div
                key={id}
                className={`notification-item ${n.isRead ? "read" : "unread"}`}
                data-id={id}
              >
                <div className="notification-icon">{icon}</div>
                <div className="notification-content">
                  <h3>{n.title}</h3>
                  <span className="notification-time">
                    {new Date(n.createdAt).toLocaleString()}
                  </span>
                  <p>{n.message}</p>
                </div>
                {!n.isRead && <div className="unread-dot" />}
                {!n.isRead && (
                  <button
                    type="button"
                    className="notification-read-btn"
                    title="Mark as read"
                    disabled={markingId === id}
                    onClick={() => handleMarkAsRead(id)}
                  >
                    {markingId === id ? "…" : "✓"}
                  </button>
                )}
              </div>
            );
          })}
        </section>
      )}

      <footer className="notifications-footer">
        <span>Library Seat &amp; Resource Reservation</span>
        <strong>•</strong>
        <span>Notifications</span>
      </footer>
    </TopHeaderShell>
  );
}
