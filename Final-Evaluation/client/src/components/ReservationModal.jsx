import { useEffect, useRef, useState } from "react";
import api from "../services/api";
import {
  formatMinutesToTime,
  getCurrentTimeString,
  getTodayDateString,
  parseTimeToMinutes
} from "../utils/format";

export default function ReservationModal({
  isOpen,
  initialResourceId = "",
  onClose,
  onSuccess,
  onConflict
}) {
  const [resources, setResources] = useState([]);
  const [loadingResources, setLoadingResources] = useState(false);
  const [resourceId, setResourceId] = useState("");
  const [date, setDate] = useState(getTodayDateString);
  const [time, setTime] = useState(getCurrentTimeString);
  const [duration, setDuration] = useState("1");

  const [slotsLoading, setSlotsLoading] = useState(false);
  const [occupiedSlots, setOccupiedSlots] = useState([]);
  const [slotsError, setSlotsError] = useState("");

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
    setAlert({ message: "", type: "" });
    const today = getTodayDateString();
    const nowTime = getCurrentTimeString();
    setDate(today);
    setTime(nowTime);
    setDuration("1");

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
                String(r.id) === String(initialResourceId) ||
                String(r.legacyId) === String(initialResourceId)
            );
            if (matched) {
              setResourceId(String(matched._id || matched.id));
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
  }, [isOpen, initialResourceId]);

  useEffect(() => {
    if (!isOpen || !resourceId || !date) {
      setOccupiedSlots([]);
      setSlotsError("");
      return;
    }

    let cancelled = false;
    async function loadSlots() {
      setSlotsLoading(true);
      setSlotsError("");
      try {
        const res = await api.reservations.getOccupiedSlots(resourceId, date);
        if (!cancelled) {
          setOccupiedSlots(res.data || []);
        }
      } catch (err) {
        if (!cancelled) {
          setSlotsError(err.message || "Could not fetch occupied slots.");
        }
      } finally {
        if (!cancelled) setSlotsLoading(false);
      }
    }

    loadSlots();
    return () => {
      cancelled = true;
    };
  }, [isOpen, resourceId, date]);

  if (!isOpen) return null;

  const handleDateChange = (nextDate) => {
    setDate(nextDate);
    if (nextDate === todayStr) {
      const currentT = getCurrentTimeString();
      if (time && time < currentT) {
        setTime(currentT);
      }
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!resourceId) {
      setAlert({ message: "Please select a resource or seat.", type: "error" });
      return;
    }
    if (!date || !time) {
      setAlert({ message: "Please select both a date and start time.", type: "error" });
      return;
    }

    setSubmitting(true);
    setAlert({ message: "", type: "" });
    try {
      await api.reservations.create({
        resourceId,
        date,
        time,
        duration: Number(duration)
      });
      setAlert({ message: "Reservation confirmed successfully in MongoDB!", type: "success" });
      await onSuccess();
      clearTimeout(timerRef.current);
      timerRef.current = setTimeout(() => {
        onClose();
      }, 650);
    } catch (error) {
      const errorMsg = error.message || "Failed to make reservation.";
      const isConflict =
        error.status === 409 ||
        errorMsg.toLowerCase().includes("conflict") ||
        errorMsg.toLowerCase().includes("already reserved") ||
        errorMsg.toLowerCase().includes("overlap");

      if (isConflict) {
        const resObj = resources.find(
          (r) =>
            String(r._id) === String(resourceId) ||
            String(r.legacyId) === String(resourceId) ||
            String(r.id) === String(resourceId)
        );
        onConflict({
          resourceId,
          resourceName: resObj ? resObj.name : `Resource #${resourceId}`,
          date,
          time,
          duration: Number(duration),
          message: errorMsg
        });
      } else {
        setAlert({ message: errorMsg, type: "error" });
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="modal-overlay show" id="reservationModal">
      <div className="reservation-modal">
        <div className="modal-header">
          <div>
            <h2>Make a Reservation</h2>
            <p>Select a resource, date and time slot.</p>
          </div>
          <button type="button" className="close-modal" onClick={onClose}>
            ×
          </button>
        </div>

        {alert.message && (
          <div id="reservationModalMessage" className={`modal-alert ${alert.type}`}>
            {alert.message}
          </div>
        )}

        <form id="reservationForm" onSubmit={handleSubmit}>
          <div className="form-group">
            <label htmlFor="reservationResource">Resource / Seat</label>
            <select
              id="reservationResource"
              value={resourceId}
              onChange={(e) => setResourceId(e.target.value)}
              disabled={loadingResources}
              required
            >
              <option value="">
                {loadingResources ? "Loading resources..." : "Select a resource"}
              </option>
              {resources.map((res) => {
                const idVal = res._id || res.id;
                return (
                  <option key={idVal} value={idVal}>
                    {res.name} ({res.category}) - {res.location}
                  </option>
                );
              })}
            </select>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label htmlFor="reservationDate">Date</label>
              <input
                type="date"
                id="reservationDate"
                min={todayStr}
                value={date}
                onChange={(e) => handleDateChange(e.target.value)}
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="reservationTime">Start Time</label>
              <input
                type="time"
                id="reservationTime"
                min={minTime}
                value={time}
                onChange={(e) => setTime(e.target.value)}
                required
              />
            </div>
          </div>

          <div className="form-group">
            <label htmlFor="reservationDuration">Duration</label>
            <select
              id="reservationDuration"
              value={duration}
              onChange={(e) => setDuration(e.target.value)}
              required
            >
              <option value="1">1 Hour</option>
              <option value="2">2 Hours</option>
              <option value="3">3 Hours</option>
              <option value="4">4 Hours</option>
            </select>
          </div>

          {resourceId && date && (
            <div
              id="resourceSlotsInfo"
              className={`slots-info ${
                slotsError
                  ? "occupied"
                  : occupiedSlots.length === 0
                  ? "available"
                  : "occupied"
              }`}
              style={{ display: "block" }}
            >
              {slotsLoading ? (
                <span>⏳ Checking occupied slots...</span>
              ) : slotsError ? (
                <span>⚠️ {slotsError}</span>
              ) : occupiedSlots.length === 0 ? (
                <>
                  <span>✓</span> All time slots are open for this resource on this date.
                </>
              ) : (
                <>
                  <span>ℹ</span> Already booked slots on this date:{" "}
                  {occupiedSlots.map((slot, idx) => {
                    const startM = parseTimeToMinutes(slot.time);
                    const endM = startM + Number(slot.duration) * 60;
                    return (
                      <span key={slot.id || idx}>
                        <strong>
                          {slot.time} – {formatMinutesToTime(endM)}
                        </strong>
                        {idx < occupiedSlots.length - 1 ? ", " : ""}
                      </span>
                    );
                  })}
                  . You can book any other hour!
                </>
              )}
            </div>
          )}

          <div className="reservation-note">
            <strong>ℹ Time Slot Policy</strong>
            <p>
              Reservations are booked on an hourly basis. You can reserve any seat that is not
              already occupied during your requested hours.
            </p>
          </div>

          <div className="modal-actions">
            <button type="button" className="cancel-btn" onClick={onClose}>
              Cancel
            </button>
            <button type="submit" className="confirm-btn" disabled={submitting}>
              {submitting ? "Confirming..." : "Confirm Reservation"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
