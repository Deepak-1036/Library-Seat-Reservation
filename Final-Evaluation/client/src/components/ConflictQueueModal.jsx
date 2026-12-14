import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import api from "../services/api";

export default function ConflictQueueModal({ conflictData, onClose, onJoined }) {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [joining, setJoining] = useState(false);
  const [alert, setAlert] = useState({ message: "", type: "" });
  const timerRef = useRef(null);

  useEffect(() => {
    return () => clearTimeout(timerRef.current);
  }, []);

  useEffect(() => {
    if (conflictData) {
      clearTimeout(timerRef.current);
      setJoining(false);
      setAlert({ message: "", type: "" });
    }
  }, [conflictData]);

  if (!conflictData) return null;

  const handleJoinQueue = async () => {
    setJoining(true);
    setAlert({ message: "", type: "" });
    try {
      const res = await api.queue.join({
        resourceId: conflictData.resourceId,
        date: conflictData.date,
        time: conflictData.time,
        duration: conflictData.duration,
        reason: `Conflict on ${conflictData.date} slot`,
        priority: user?.role === "faculty" ? 3 : 1
      });
      setAlert({
        message: res.message || `✓ Joined! You are #${res.position} in line.`,
        type: "success"
      });
      clearTimeout(timerRef.current);
      timerRef.current = setTimeout(() => {
        onJoined();
        navigate("/queue");
      }, 900);
    } catch (err) {
      setAlert({
        message: err.message || "Failed to join queue.",
        type: "error"
      });
    } finally {
      setJoining(false);
    }
  };

  return (
    <div
      id="conflictQueueModal"
      className="auth-modal-overlay"
      style={{
        position: "fixed",
        top: 0,
        left: 0,
        width: "100%",
        height: "100%",
        background: "rgba(16,12,38,0.7)",
        backdropFilter: "blur(5px)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        zIndex: 100000
      }}
    >
      <div
        className="auth-modal-card"
        style={{
          background: "#ffffff",
          width: "100%",
          maxWidth: "460px",
          borderRadius: "18px",
          padding: "32px 28px",
          position: "relative",
          boxShadow: "0 20px 50px rgba(0,0,0,0.3)",
          border: "1px solid #fee2e2",
          textAlign: "center"
        }}
      >
        <div
          style={{
            width: "64px",
            height: "64px",
            background: "#fef2f2",
            borderRadius: "50%",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            margin: "0 auto 16px",
            fontSize: "30px",
            border: "2px solid #fecaca"
          }}
        >
          ⚠️
        </div>
        <h2 style={{ color: "#991b1b", fontSize: "22px", margin: "0 0 8px" }}>
          Time Slot Already Booked!
        </h2>
        <p
          id="conflictModalDetails"
          style={{ color: "#4b5563", fontSize: "14px", lineHeight: 1.5, margin: "0 0 20px" }}
        >
          {conflictData.message ||
            "This seat/resource is already reserved for this time. Would you like to join the Priority Waiting List for this slot?"}
        </p>

        <div
          style={{
            background: "#f8fafc",
            border: "1px solid #e2e8f0",
            borderRadius: "10px",
            padding: "14px",
            marginBottom: "22px",
            textAlign: "left",
            fontSize: "13px"
          }}
        >
          <div style={{ marginBottom: "6px" }}>
            <span style={{ color: "#64748b" }}>Resource:</span>{" "}
            <strong id="conflictResName" style={{ color: "#1e293b" }}>
              {conflictData.resourceName}
            </strong>
          </div>
          <div style={{ marginBottom: "6px" }}>
            <span style={{ color: "#64748b" }}>Date &amp; Time:</span>{" "}
            <strong id="conflictDateTime" style={{ color: "#1e293b" }}>
              {conflictData.date} at {conflictData.time} ({conflictData.duration} hr)
            </strong>
          </div>
          <div>
            <span style={{ color: "#64748b" }}>Auto-Action:</span>{" "}
            <span style={{ color: "#16a34a", fontWeight: 600 }}>
              You will get automatically booked if vacated!
            </span>
          </div>
        </div>

        {alert.message && (
          <div
            id="conflictActionAlert"
            style={{
              padding: "10px",
              borderRadius: "8px",
              fontSize: "13px",
              marginBottom: "14px",
              background: alert.type === "success" ? "#f0fdf4" : "#fef2f2",
              color: alert.type === "success" ? "#15803d" : "#b91c1c"
            }}
          >
            {alert.message}
          </div>
        )}

        <div style={{ display: "flex", gap: "12px" }}>
          <button
            type="button"
            onClick={onClose}
            style={{
              flex: 1,
              padding: "12px",
              background: "#f1f5f9",
              color: "#475569",
              border: "none",
              borderRadius: "8px",
              fontWeight: 600,
              cursor: "pointer"
            }}
          >
            Choose Other Time
          </button>
          <button
            type="button"
            id="joinConflictQueueBtn"
            onClick={handleJoinQueue}
            disabled={joining}
            style={{
              flex: 1.5,
              padding: "12px",
              background: "#5736e8",
              color: "white",
              border: "none",
              borderRadius: "8px",
              fontWeight: 700,
              cursor: "pointer",
              boxShadow: "0 4px 12px rgba(87,54,232,0.3)"
            }}
          >
            {joining ? "Joining Queue..." : "⚡ Join Waiting List"}
          </button>
        </div>
      </div>
    </div>
  );
}
