import { useEffect, useState } from "react";
import api from "../services/api";

export default function ResourceModal({ isOpen, editingResource, onClose, onSaved }) {
  const [name, setName] = useState("");
  const [category, setCategory] = useState("");
  const [location, setLocation] = useState("");
  const [description, setDescription] = useState("");
  const [status, setStatus] = useState("Available");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (isOpen) {
      if (editingResource) {
        setName(editingResource.name || "");
        setCategory(editingResource.category || "");
        setLocation(editingResource.location || "");
        setDescription(editingResource.description || "");
        setStatus(editingResource.status || "Available");
      } else {
        setName("");
        setCategory("");
        setLocation("");
        setDescription("");
        setStatus("Available");
      }
      setError("");
      setSaving(false);
    }
  }, [isOpen, editingResource]);

  if (!isOpen) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!name.trim() || !category || !location.trim()) {
      setError("Name, category, and location are required.");
      return;
    }

    setSaving(true);
    setError("");
    try {
      const payload = {
        name: name.trim(),
        category,
        location: location.trim(),
        description: description.trim(),
        status
      };

      if (editingResource) {
        const id = editingResource._id || editingResource.id;
        await api.resources.update(id, payload);
        onSaved("Resource updated successfully.");
      } else {
        await api.resources.create(payload);
        onSaved("Resource created successfully.");
      }
    } catch (err) {
      setError(err.message || "Failed to save resource.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="modal-overlay show" id="resourceModal">
      <div className="resource-modal">
        <div className="modal-header">
          <div>
            <h2 id="modalTitle">{editingResource ? "Edit Resource" : "Add Resource"}</h2>
            <p>Enter the resource details below.</p>
          </div>
          <button type="button" className="close-modal" onClick={onClose}>
            ×
          </button>
        </div>

        {error && (
          <div
            style={{
              padding: "10px 12px",
              marginBottom: "14px",
              borderRadius: "6px",
              background: "#ffe9e9",
              color: "#c0392b",
              fontSize: "12px",
              border: "1px solid #f5c2c2"
            }}
          >
            {error}
          </div>
        )}

        <form id="resourceForm" onSubmit={handleSubmit}>
          <div className="form-group">
            <label htmlFor="resourceName">Resource Name</label>
            <input
              type="text"
              id="resourceName"
              placeholder="Example: Seat A-101"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
            />
          </div>

          <div className="form-row">
            <div className="form-group">
              <label htmlFor="resourceCategory">Category</label>
              <select
                id="resourceCategory"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                required
              >
                <option value="">Select Category</option>
                <option value="Seat">Seat</option>
                <option value="Computer">Computer</option>
                <option value="Book">Book</option>
                <option value="Room">Study Room</option>
                <option value="Equipment">Equipment</option>
              </select>
            </div>

            <div className="form-group">
              <label htmlFor="resourceLocation">Location</label>
              <input
                type="text"
                id="resourceLocation"
                placeholder="Example: Floor 2"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                required
              />
            </div>
          </div>

          <div className="form-group">
            <label htmlFor="resourceDescription">Description</label>
            <textarea
              id="resourceDescription"
              rows={3}
              placeholder="Enter a short description..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="resourceStatus">Status</label>
            <select
              id="resourceStatus"
              value={status}
              onChange={(e) => setStatus(e.target.value)}
            >
              <option value="Available">Available</option>
              <option value="Reserved">Reserved</option>
              <option value="Maintenance">Maintenance</option>
            </select>
          </div>

          <div className="modal-actions">
            <button type="button" className="cancel-btn" onClick={onClose}>
              Cancel
            </button>
            <button type="submit" className="save-resource-btn" disabled={saving}>
              {saving ? "Saving..." : "Save Resource"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
