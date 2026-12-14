import { useCallback, useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import DashboardShell from "../components/DashboardShell";
import JoinQueueModal from "../components/JoinQueueModal";
import QueueItemCard from "../components/QueueItemCard";
import StatCard from "../components/StatCard";
import { ErrorBanner, LoadingState, SuccessBanner } from "../components/StatusFeedback";
import { useAuth } from "../context/AuthContext";
import api from "../services/api";
import "../styles/queue.css";
import "../styles/dashboard.css";

export default function QueuePage() {
  const { user, refreshUnreadCount } = useAuth();
  const [searchParams, setSearchParams] = useSearchParams();

  const [queueRequests, setQueueRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [successMsg, setSuccessMsg] = useState("");
  const [leavingId, setLeavingId] = useState(null);

  const [modalOpen, setModalOpen] = useState(false);
  const [preselectedResourceId, setPreselectedResourceId] = useState("");

  const loadQueue = useCallback(
    async ({ silent = false } = {}) => {
      if (!silent) {
        setLoading(true);
        setError("");
      }
      try {
        const res = await api.queue.getAll();
        setQueueRequests(res.data || []);
        refreshUnreadCount();
      } catch (err) {
        if (!silent) {
          setError(err.message || "Failed to load queue status.");
        }
      } finally {
        if (!silent) setLoading(false);
      }
    },
    [refreshUnreadCount]
  );

  useEffect(() => {
    loadQueue();
    const intervalId = setInterval(() => {
      loadQueue({ silent: true });
    }, 3500);
    return () => clearInterval(intervalId);
  }, [loadQueue]);

  useEffect(() => {
    const resParam = searchParams.get("resource");
    if (resParam) {
      setPreselectedResourceId(resParam);
      setModalOpen(true);
    }
  }, [searchParams]);

  const handleCloseModal = () => {
    setModalOpen(false);
    setPreselectedResourceId("");
    if (searchParams.has("resource")) {
      const nextParams = new URLSearchParams(searchParams);
      nextParams.delete("resource");
      setSearchParams(nextParams, { replace: true });
    }
  };

  const handleLeaveQueue = async (id) => {
    if (!window.confirm("Are you sure you want to leave this queue?")) return;
    setLeavingId(id);
    setError("");
    setSuccessMsg("");
    try {
      await api.queue.cancel(id);
      setSuccessMsg("Removed from queue successfully.");
      await loadQueue();
    } catch (err) {
      setError(err.message || "Failed to leave queue.");
    } finally {
      setLeavingId(null);
    }
  };

  const uid = user?._id || user?.id;
  const allWaitingQueue = queueRequests.filter((r) => r.status === "waiting");
  const getQueuePosition = (item) => {
    if (typeof item.position === "number") return item.position;
    const ahead = allWaitingQueue.filter((other) => {
      if (String(other.resourceId) !== String(item.resourceId)) return false;
      if (item.date && other.date && other.date !== item.date) return false;
      if (other.priority > item.priority) return true;
      if (other.priority === item.priority) {
        return new Date(other.createdAt) < new Date(item.createdAt);
      }
      return false;
    }).length;
    return ahead + 1;
  };

  const myWaitingQueue = allWaitingQueue.filter(
    (r) => r.userId === uid || String(r.userId) === String(uid)
  );
  const myServedQueue = queueRequests.filter(
    (r) => (r.userId === uid || String(r.userId) === String(uid)) && r.status === "served"
  );
  const myPositions = myWaitingQueue.map(getQueuePosition);
  const highestPosition = myPositions.length > 0 ? `#${Math.min(...myPositions)}` : "—";

  return (
    <DashboardShell pageClass="page-queue" showRoleBadge>
      <section
        className="queue-header"
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          flexWrap: "wrap",
          gap: "15px",
          marginBottom: "25px"
        }}
      >
        <div>
          <p className="dashboard-label">PRIORITY QUEUE</p>
          <h1>My Queue</h1>
          <p>Track your position for unavailable resources or join the waiting list.</p>
        </div>
        <button
          type="button"
          onClick={() => {
            setPreselectedResourceId("");
            setModalOpen(true);
          }}
          style={{
            background: "#5736e8",
            color: "white",
            border: "none",
            padding: "12px 22px",
            borderRadius: "8px",
            fontWeight: 700,
            cursor: "pointer",
            fontSize: "14px",
            boxShadow: "0 4px 12px rgba(87,54,232,0.25)",
            display: "flex",
            alignItems: "center",
            gap: "8px"
          }}
        >
          <span>+</span> Join Waiting List
        </button>
      </section>

      <ErrorBanner message={error} onRetry={() => loadQueue()} />
      <SuccessBanner message={successMsg} onClose={() => setSuccessMsg("")} />

      <section className="queue-stats">
        <StatCard
          cardClass="queue-stat"
          iconClass="queue-stat-icon"
          colorClass="purple"
          icon="⏳"
          label="Queue Requests"
          value={loading ? "..." : myWaitingQueue.length}
        />
        <StatCard
          cardClass="queue-stat"
          iconClass="queue-stat-icon"
          colorClass="orange"
          icon="#1"
          label="Highest Position"
          value={loading ? "..." : highestPosition}
        />
        <StatCard
          cardClass="queue-stat"
          iconClass="queue-stat-icon"
          colorClass="green"
          icon="✓"
          label="Served"
          value={loading ? "..." : myServedQueue.length}
        />
      </section>

      <div className="queue-info">
        <strong>💡 How Priority Queue Works</strong>
        <p>
          Requests are arranged according to priority. When priorities are equal, the earlier
          request is served first.
        </p>
      </div>

      <section className="queue-list" id="queueList">
        {loading ? (
          <LoadingState message="Loading queue entries..." />
        ) : myWaitingQueue.length === 0 && myServedQueue.length === 0 ? (
          <div
            className="empty-queue"
            style={{
              textAlign: "center",
              padding: "45px 20px",
              color: "#6b7280",
              background: "white",
              borderRadius: "12px",
              border: "1px dashed #d9d5f0"
            }}
          >
            <div style={{ fontSize: "38px", marginBottom: "10px" }}>⏳</div>
            <h3 style={{ color: "#252548", fontSize: "18px", marginBottom: "6px" }}>
              You are not waiting in any queue
            </h3>
            <p
              style={{
                maxWidth: "440px",
                margin: "0 auto 18px",
                fontSize: "14px",
                lineHeight: 1.5
              }}
            >
              When a seat or computer is currently occupied, you can join the waiting list with
              your requested date &amp; time slot. When vacated, your booking is confirmed
              automatically!
            </p>
            <button
              type="button"
              onClick={() => setModalOpen(true)}
              style={{
                background: "#5736e8",
                color: "white",
                border: "none",
                padding: "10px 20px",
                borderRadius: "8px",
                fontWeight: 700,
                cursor: "pointer"
              }}
            >
              + Join Waiting List Now
            </button>
          </div>
        ) : (
          <>
            {myWaitingQueue.length > 0 && (
              <>
                <h3
                  style={{
                    color: "#252548",
                    margin: "0 0 14px 0",
                    fontSize: "17px",
                    display: "flex",
                    alignItems: "center",
                    gap: "8px"
                  }}
                >
                  <span>⏳</span> Active Waiting List ({myWaitingQueue.length})
                </h3>
                {myWaitingQueue.map((item, idx) => {
                  const id = item._id || item.id;
                  return (
                    <QueueItemCard
                      key={id}
                      item={item}
                      index={idx}
                      position={getQueuePosition(item)}
                      leaving={leavingId === id}
                      onLeave={handleLeaveQueue}
                    />
                  );
                })}
              </>
            )}

            {myServedQueue.length > 0 && (
              <>
                <h3
                  style={{
                    color: "#166534",
                    margin: "24px 0 14px 0",
                    fontSize: "17px",
                    display: "flex",
                    alignItems: "center",
                    gap: "8px"
                  }}
                >
                  <span>🎉</span> Auto-Promoted &amp; Booked ({myServedQueue.length})
                </h3>
                {myServedQueue.map((item, idx) => (
                  <QueueItemCard key={item._id || item.id} item={item} index={idx} />
                ))}
              </>
            )}
          </>
        )}
      </section>

      <JoinQueueModal
        isOpen={modalOpen}
        initialResourceId={preselectedResourceId}
        onClose={handleCloseModal}
        onJoined={() => loadQueue()}
      />
    </DashboardShell>
  );
}
