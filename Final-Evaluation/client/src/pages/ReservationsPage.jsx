import { useCallback, useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import ConflictQueueModal from "../components/ConflictQueueModal";
import DashboardShell from "../components/DashboardShell";
import ReservationCard from "../components/ReservationCard";
import ReservationModal from "../components/ReservationModal";
import StatCard from "../components/StatCard";
import { ErrorBanner, LoadingState, SuccessBanner } from "../components/StatusFeedback";
import { useAuth } from "../context/AuthContext";
import api from "../services/api";
import "../styles/reservations.css";
import "../styles/dashboard.css";

export default function ReservationsPage() {
  const { refreshUnreadCount } = useAuth();
  const [searchParams, setSearchParams] = useSearchParams();

  const [reservations, setReservations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [successMsg, setSuccessMsg] = useState("");
  const [cancellingId, setCancellingId] = useState(null);

  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("all");

  const [modalOpen, setModalOpen] = useState(false);
  const [preselectedResourceId, setPreselectedResourceId] = useState("");
  const [conflictData, setConflictData] = useState(null);

  const loadReservations = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const res = await api.reservations.getAll({ mine: "true" });
      setReservations(res.data || []);
      refreshUnreadCount();
    } catch (err) {
      setError(err.message || "Failed to load reservations.");
    } finally {
      setLoading(false);
    }
  }, [refreshUnreadCount]);

  useEffect(() => {
    loadReservations();
  }, [loadReservations]);

  useEffect(() => {
    const selectedRes = searchParams.get("resource");
    if (selectedRes) {
      setPreselectedResourceId(selectedRes);
      setModalOpen(true);
    }
  }, [searchParams]);

  const handleCloseReservationModal = () => {
    setModalOpen(false);
    setPreselectedResourceId("");
    if (searchParams.has("resource")) {
      const nextParams = new URLSearchParams(searchParams);
      nextParams.delete("resource");
      setSearchParams(nextParams, { replace: true });
    }
  };

  const handleCancelReservation = async (id) => {
    if (!window.confirm("Are you sure you want to cancel this reservation?")) return;
    setCancellingId(id);
    setError("");
    setSuccessMsg("");
    try {
      const res = await api.reservations.cancel(id);
      setSuccessMsg(res.message || "Reservation cancelled successfully.");
      await loadReservations();
    } catch (err) {
      setError(err.message || "Failed to cancel reservation.");
    } finally {
      setCancellingId(null);
    }
  };

  const filtered = reservations.filter((r) => {
    const text = `${r.resourceName} ${r.category} ${r.location}`.toLowerCase();
    const matchesSearch = text.includes(search.toLowerCase());
    const matchesFilter = filter === "all" || r.status === filter;
    return matchesSearch && matchesFilter;
  });

  const totalCount = reservations.length;
  const activeCount = reservations.filter((r) => r.status === "active").length;
  const pendingCount = reservations.filter((r) => r.status === "pending").length;
  const completedCount = reservations.filter((r) => r.status === "completed").length;

  return (
    <DashboardShell pageClass="page-reservations" showRoleBadge>
      <section className="reservation-header">
        <div>
          <p className="dashboard-label">RESERVATION MANAGEMENT</p>
          <h1>My Reservations</h1>
          <p>View and manage your library bookings.</p>
        </div>
        <button
          type="button"
          className="new-reservation-btn"
          style={{ border: "none", cursor: "pointer" }}
          onClick={() => {
            setPreselectedResourceId("");
            setModalOpen(true);
          }}
        >
          + New Reservation
        </button>
      </section>

      <ErrorBanner message={error} onRetry={loadReservations} />
      <SuccessBanner message={successMsg} onClose={() => setSuccessMsg("")} />

      <section className="reservation-stats">
        <StatCard
          cardClass="reservation-stat"
          iconClass="reservation-stat-icon"
          colorClass="purple"
          icon="📅"
          label="Total Reservations"
          value={loading ? "..." : totalCount}
        />
        <StatCard
          cardClass="reservation-stat"
          iconClass="reservation-stat-icon"
          colorClass="green"
          icon="✓"
          label="Active"
          value={loading ? "..." : activeCount}
        />
        <StatCard
          cardClass="reservation-stat"
          iconClass="reservation-stat-icon"
          colorClass="orange"
          icon="⏳"
          label="Pending"
          value={loading ? "..." : pendingCount}
        />
        <StatCard
          cardClass="reservation-stat"
          iconClass="reservation-stat-icon"
          colorClass="blue"
          icon="✓"
          label="Completed"
          value={loading ? "..." : completedCount}
        />
      </section>

      <section className="reservation-controls">
        <div className="reservation-search">
          🔎
          <input
            type="text"
            id="reservationSearch"
            placeholder="Search reservations..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <select
          id="reservationFilter"
          value={filter}
          onChange={(e) => setFilter(e.target.value)}
        >
          <option value="all">All Reservations</option>
          <option value="active">Active</option>
          <option value="pending">Pending</option>
          <option value="completed">Completed</option>
          <option value="cancelled">Cancelled</option>
        </select>
      </section>

      <section className="reservations-container" id="reservationsContainer">
        {loading ? (
          <LoadingState message="Loading your reservations..." />
        ) : filtered.length === 0 ? (
          <div className="empty-reservations">
            <div className="empty-icon">📅</div>
            <h2>No reservations found</h2>
            <p>You don&apos;t have any reservations matching your search.</p>
            <Link to="/resources">Browse Resources</Link>
          </div>
        ) : (
          filtered.map((res) => {
            const resId = res._id || res.id;
            return (
              <ReservationCard
                key={resId}
                reservation={res}
                cancelling={cancellingId === resId}
                onCancel={handleCancelReservation}
              />
            );
          })
        )}
      </section>

      <ReservationModal
        isOpen={modalOpen}
        initialResourceId={preselectedResourceId}
        onClose={handleCloseReservationModal}
        onSuccess={loadReservations}
        onConflict={(data) => setConflictData(data)}
      />

      <ConflictQueueModal
        conflictData={conflictData}
        onClose={() => setConflictData(null)}
        onJoined={() => {
          setConflictData(null);
          handleCloseReservationModal();
        }}
      />
    </DashboardShell>
  );
}
