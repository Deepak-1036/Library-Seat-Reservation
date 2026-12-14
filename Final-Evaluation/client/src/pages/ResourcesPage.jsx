import { useCallback, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import DashboardShell from "../components/DashboardShell";
import ResourceCard from "../components/ResourceCard";
import ResourceModal from "../components/ResourceModal";
import { ErrorBanner, LoadingState, SuccessBanner } from "../components/StatusFeedback";
import { useAuth } from "../context/AuthContext";
import api from "../services/api";
import "../styles/resources.css";
import "../styles/dashboard.css";

export default function ResourcesPage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const isAdmin = user?.role === "admin";

  const [resources, setResources] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [successMsg, setSuccessMsg] = useState("");
  const [deletingId, setDeletingId] = useState(null);

  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("all");
  const [status, setStatus] = useState("all");

  const [modalOpen, setModalOpen] = useState(false);
  const [editingResource, setEditingResource] = useState(null);

  const loadResources = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const res = await api.resources.getAll();
      setResources(res.data || []);
    } catch (err) {
      setError(err.message || "Failed to load library resources.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadResources();
  }, [loadResources]);

  const filtered = resources.filter((res) => {
    const inUse = res.inUse;
    const currentEffectiveStatus =
      res.status === "Maintenance"
        ? "Maintenance"
        : res.status === "Reserved" || inUse
          ? "In Use"
          : "Available";

    const text = `${res.name} ${res.description || ""} ${res.location}`.toLowerCase();
    const matchesSearch = text.includes(search.toLowerCase());
    const matchesCategory = category === "all" || res.category === category;
    const matchesStatus =
      status === "all" ||
      (status === "Available" && currentEffectiveStatus === "Available") ||
      (status === "Reserved" && currentEffectiveStatus === "In Use") ||
      (status === "Maintenance" && currentEffectiveStatus === "Maintenance");

    return matchesSearch && matchesCategory && matchesStatus;
  });

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this resource?")) return;
    setDeletingId(id);
    setError("");
    setSuccessMsg("");
    try {
      await api.resources.delete(id);
      setSuccessMsg("Resource deleted successfully from MongoDB.");
      await loadResources();
    } catch (err) {
      setError(err.message || "Failed to delete resource.");
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <DashboardShell pageClass="page-resources" showRoleBadge>
      <section className="resource-header">
        <div>
          <p className="dashboard-label">LIBRARY RESOURCES</p>
          <h1>Browse Resources</h1>
          <p>Find and manage available library seats, rooms, books and equipment.</p>
        </div>

        {isAdmin && (
          <button
            type="button"
            id="addResourceBtn"
            className="add-resource-btn"
            onClick={() => {
              setEditingResource(null);
              setModalOpen(true);
            }}
          >
            + Add Resource
          </button>
        )}
      </section>

      <ErrorBanner message={error} onRetry={loadResources} />
      <SuccessBanner message={successMsg} onClose={() => setSuccessMsg("")} />

      <section className="resource-controls">
        <div className="search-box">
          <span>🔎</span>
          <input
            type="text"
            id="searchInput"
            placeholder="Search resources..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        <select
          id="categoryFilter"
          value={category}
          onChange={(e) => setCategory(e.target.value)}
        >
          <option value="all">All Categories</option>
          <option value="Seat">Seats</option>
          <option value="Computer">Computers</option>
          <option value="Book">Books</option>
          <option value="Room">Study Rooms</option>
          <option value="Equipment">Equipment</option>
        </select>

        <select
          id="statusFilter"
          value={status}
          onChange={(e) => setStatus(e.target.value)}
        >
          <option value="all">All Status</option>
          <option value="Available">Available</option>
          <option value="Reserved">Reserved</option>
          <option value="Maintenance">Maintenance</option>
        </select>
      </section>

      <div className="resource-summary">
        <span>
          Showing <strong id="resourceCount">{filtered.length}</strong> resources
        </span>
      </div>

      {loading ? (
        <LoadingState message="Loading resources..." />
      ) : (
        <section className="resource-grid" id="resourceGrid">
          {filtered.length === 0 ? (
            <div className="no-resources">
              <div className="no-resources-icon">🔎</div>
              <h2>No resources found</h2>
              <p>Try changing your search or filters.</p>
            </div>
          ) : (
            filtered.map((res) => {
              const resId = res._id || res.id;
              return (
                <ResourceCard
                  key={resId}
                  resource={res}
                  isAdmin={isAdmin}
                  deleting={deletingId === resId}
                  onReserve={(id) => navigate(`/reservations?resource=${encodeURIComponent(id)}`)}
                  onJoinWaitlist={(id) => navigate(`/queue?resource=${encodeURIComponent(id)}`)}
                  onEdit={(item) => {
                    setEditingResource(item);
                    setModalOpen(true);
                  }}
                  onDelete={handleDelete}
                />
              );
            })
          )}
        </section>
      )}

      {isAdmin && (
        <ResourceModal
          isOpen={modalOpen}
          editingResource={editingResource}
          onClose={() => {
            setModalOpen(false);
            setEditingResource(null);
          }}
          onSaved={async (msg) => {
            setModalOpen(false);
            setEditingResource(null);
            setSuccessMsg(msg);
            await loadResources();
          }}
        />
      )}
    </DashboardShell>
  );
}
