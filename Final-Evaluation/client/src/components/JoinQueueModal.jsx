import { useEffect, useRef, useState } from "react";
import { useAuth } from "../context/AuthContext";
import api from "../services/api";
import { getCurrentTimeString, getTodayDateString } from "../utils/format";

export default function JoinQueueModal({
  isOpen,
  initialResourceId = "",
  onClose,
  onJoined
}) {
  const { user } = useAuth();
  const [resources, setResources] = useState([]);
  const [loadingResources, setLoadingResources] = useState(false);

  const [resourceId, setResourceId] = useState("");
  const [date, setDate] = useState(getTodayDateString);
  const [time, setTime] = useState(getCurrentTimeString);
  const [duration, setDuration] = useState("1");
  const [reason, setReason] = useState("");
  const [priority, setPriority] = useState("1");

  const [alert, setAlert] = useState({ message: "", type: "" });
  const [submitting, setSubmitting] = useState(false);
  const timerRef = useRef(null);

  useEffect(() => {
    return () => clearTimeout(timerRef.current);
  }, []);

  const todayStr = getTodayDateString();
  const minTime = date === todayStr ? getCurrentTimeString() : undefined;

  useEffect(() => {
    if (!isOpen) return;
    let cancelled = false;
    setDate(getTodayDateString());
    setTime(getCurrentTimeString());
    setDuration("1");
    setReason("");
    setPriority(user?.role === "faculty" ? "3" : "1");
    setAlert({ message: "", type: "" });

    async function loadResources() {
      setLoadingResources(true);
      try {
        const res = await api.resources.getAll();
        const list = (res.data || []).filter((r) => r.status !== "Maintenance");
        if (!cancelled) {
          setResources(list);
          if (initialResourceId) {
            const matched = list.find(
              (r) =>
                String(r._id) === String(initialResourceId) ||
                String(r.legacyId) === String(initialResourceId) ||
                String(r.id) === String(initialResourceId)
            );
            if (matched) {
              setResourceId(String(matched._id || matched.legacyId || matched.id));
            } else {
              setResourceId("");
              setAlert({
                message: "Selected resource is unavailable or under maintenance.",
                type: "error"
              });
            }
          } else {
            setResourceId("");
          }
        }
      } catch (err) {
        if (!cancelled) {
          setAlert({ message: err.message || "Failed to load resources.", type: "error" });
        }
      } finally {
        if (!cancelled) setLoadingResources(false);
      }
    }

    loadResources();
    return () => {
      cancelled = true;
    };
  }, [isOpen, initialResourceId, user?.role]);

  if (!isOpen) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!resourceId) {
      setAlert({ message: "Please select a resource.", type: "error" });
      return;
    }

    setSubmitting(true);
    setAlert({ message: "", type: "" });
    try {
      const res = await api.queue.join({
        resourceId,
        date: date || todayStr,
        time: time || "12:00",
        duration: Number(duration) || 1,
        reason: reason.trim(),
        priority: Number(priority) || 1
      });
      setAlert({
        message: res.message || "Successfully joined the queue!",
        type: "success"
      });
      clearTimeout(timerRef.current);
      timerRef.current = setTimeout(() => {
        onJoined();
        onClose();
      }, 750);
    } catch (err) {
      setAlert({ message: err.message || "Failed to join queue.", type: "error" });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      id="joinQueueModal"
      className="auth-modal-overlay"
      style={{
        position: "fixed",
        top: 0,
        left: 0,
        width: "100%",
        height: "100%",
        background: "rgba(16,12,38,0.65)",
        backdropFilter: "blur(4px)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        zIndex: 99999
      }}
    >
      <div
        className="auth-modal-card"
        style={{
          background: "#ffffff",
          width: "100%",
          maxWidth: "440px",
          borderRadius: "16px",
          padding: "30px",
          position: "relative",
          boxShadow: "0 20px 45px rgba(27,20,69,0.22)",
          border: "1px solid #ebe7f7"
        }}
      >
        <button
          type="button"
          className="auth-modal-close"
          onClick={onClose}
          style={{
            position: "absolute",
            top: "18px",
            right: "20px",
            background: "#f1effa",
            border: "none",
            width: "32px",
            height: "32px",
            borderRadius: "50%",
            cursor: "pointer",
            fontSize: "16px",
            display: "flex",
            alignItems: "center",
            justifyContent: "center"
          }}
        >
          ✕
        </button>

        <div style={{ textAlign: "center", marginBottom: "20px" }}>
          <span style={{ fontSize: "36px" }}>⏳</span>
          <h2 style={{ margin: "6px 0 4px", color: "#1e1b4b", fontSize: "22px" }}>
            Join Waiting List
          </h2>
          <p style={{ margin: 0, fontSize: "13px", color: "#6c6a85" }}>
            Get automatically reserved when a slot opens
          </p>
        </div>

        {alert.message && (
          <div
            id="joinQueueAlert"
            style={{
              padding: "10px 14px",
              borderRadius: "8px",
              fontSize: "13px",
              marginBottom: "14px",
              lineHeight: 1.4,
              background: alert.type === "success" ? "#f0fdf4" : "#fef2f2",
              color: alert.type === "success" ? "#15803d" : "#b91c1c"
            }}
          >
            {alert.message}
          </div>
        )}

        <form id="joinQueueForm" onSubmit={handleSubmit}>
          <div className="form-group" style={{ marginBottom: "14px" }}>
            <label
              style={{
                display: "block",
                fontSize: "13px",
                fontWeight: 600,
                color: "#252548",
                marginBottom: "6px"
              }}
            >
              Select Resource
            </label>
            <select
              id="queueResourceSelect"
              value={resourceId}
              onChange={(e) => setResourceId(e.target.value)}
              disabled={loadingResources}
              required
              style={{
                width: "100%",
                padding: "10px 12px",
                border: "1px solid #d9d5f0",
                borderRadius: "8px",
                fontSize: "14px",
                background: "white"
              }}
            >
              <option value="">
                {loadingResources ? "Loading resources..." : "-- Choose a resource / seat --"}
              </option>
              {resources.map((r) => {
                const resId = r._id || r.legacyId || r.id;
                const statusLabel = r.inUse ? " (Currently In Use)" : " (Available)";
                return (
                  <option key={resId} value={resId}>
                    {r.name} - {r.location}
                    {statusLabel}
                  </option>
                );
              })}
            </select>
          </div>

          <div style={{ display: "flex", gap: "12px", marginBottom: "14px" }}>
            <div style={{ flex: 1 }}>
              <label
                style={{
                  display: "block",
                  fontSize: "13px",
                  fontWeight: 600,
                  color: "#252548",
                  marginBottom: "6px"
                }}
              >
                Date
              </label>
              <input
                type="date"
                id="queueDateInput"
                min={todayStr}
                value={date}
                onChange={(e) => {
                  const nextDate = e.target.value;
                  setDate(nextDate);
                  if (nextDate === todayStr) {
                    const currentT = getCurrentTimeString();
                    if (time && time < currentT) setTime(currentT);
                  }
                }}
                required
                style={{
                  width: "100%",
                  padding: "10px 12px",
                  border: "1px solid #d9d5f0",
                  borderRadius: "8px",
                  fontSize: "14px",
                  boxSizing: "border-box"
                }}
              />
            </div>

            <div style={{ flex: 1 }}>
              <label
                style={{
                  display: "block",
                  fontSize: "13px",
                  fontWeight: 600,
                  color: "#252548",
                  marginBottom: "6px"
                }}
              >
                Preferred Time
              </label>
              <input
                type="time"
                id="queueTimeInput"
                min={minTime}
                value={time}
                onChange={(e) => setTime(e.target.value)}
                required
                style={{
                  width: "100%",
                  padding: "10px 12px",
                  border: "1px solid #d9d5f0",
                  borderRadius: "8px",
                  fontSize: "14px",
                  boxSizing: "border-box"
                }}
              />
            </div>
          </div>

          <div className="form-group" style={{ marginBottom: "14px" }}>
            <label
              style={{
                display: "block",
                fontSize: "13px",
                fontWeight: 600,
                color: "#252548",
                marginBottom: "6px"
              }}
            >
              Duration
            </label>
            <select
              id="queueDurationSelect"
              value={duration}
              onChange={(e) => setDuration(e.target.value)}
              style={{
                width: "100%",
                padding: "10px 12px",
                border: "1px solid #d9d5f0",
                borderRadius: "8px",
                fontSize: "14px",
                background: "white"
              }}
            >
              <option value="1">1 Hour</option>
              <option value="2">2 Hours</option>
              <option value="3">3 Hours</option>
              <option value="4">4 Hours</option>
            </select>
          </div>

          <div className="form-group" style={{ marginBottom: "14px" }}>
            <label
              style={{
                display: "block",
                fontSize: "13px",
                fontWeight: 600,
                color: "#252548",
                marginBottom: "6px"
              }}
            >
              Purpose / Reason
            </label>
            <input
              type="text"
              id="queueReasonInput"
              placeholder="e.g. Exam preparation, Research, Project"
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              required
              style={{
                width: "100%",
                padding: "10px 12px",
                border: "1px solid #d9d5f0",
                borderRadius: "8px",
                fontSize: "14px",
                boxSizing: "border-box"
              }}
            />
          </div>

          <div className="form-group" style={{ marginBottom: "18px" }}>
            <label
              style={{
                display: "block",
                fontSize: "13px",
                fontWeight: 600,
                color: "#252548",
                marginBottom: "6px"
              }}
            >
              Urgency / Priority
            </label>
            <select
              id="queuePrioritySelect"
              value={priority}
              onChange={(e) => setPriority(e.target.value)}
              style={{
                width: "100%",
                padding: "10px 12px",
                border: "1px solid #d9d5f0",
                borderRadius: "8px",
                fontSize: "14px",
                background: "white"
              }}
            >
              <option value="1">Standard (Normal study session)</option>
              <option value="2">Medium (Same-day assignment/exam)</option>
              {user?.role !== "student" && (
                <option value="3">High (Faculty / Urgent academic request)</option>
              )}
            </select>
          </div>

          <button
            type="submit"
            id="submitJoinQueueBtn"
            disabled={submitting}
            style={{
              width: "100%",
              padding: "12px",
              background: "#5736e8",
              color: "white",
              border: "none",
              borderRadius: "8px",
              fontWeight: "bold",
              fontSize: "15px",
              cursor: "pointer"
            }}
          >
            {submitting ? "Joining Queue..." : "Confirm & Join Queue →"}
          </button>
        </form>
      </div>
    </div>
  );
}
