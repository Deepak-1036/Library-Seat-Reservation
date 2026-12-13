const API_BASE_URL = (import.meta.env.VITE_API_URL || "")
  .trim()
  .replace(/\/+$/, "")
  .replace(/\/api$/, "");

export function getToken() {
  return localStorage.getItem("authToken");
}

export function setToken(token) {
  if (token) {
    localStorage.setItem("authToken", token);
  } else {
    localStorage.removeItem("authToken");
  }
}

export function getStoredUser() {
  try {
    return JSON.parse(localStorage.getItem("currentUser"));
  } catch {
    return null;
  }
}

export function setStoredUser(user) {
  if (user) {
    localStorage.setItem("currentUser", JSON.stringify(user));
    localStorage.setItem("loggedInUser", JSON.stringify(user));
  } else {
    localStorage.removeItem("currentUser");
    localStorage.removeItem("loggedInUser");
  }
}

async function request(endpoint, options = {}) {
  const url = `${API_BASE_URL}${endpoint}`;
  const token = getToken();
  const headers = {
    "Content-Type": "application/json",
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...(options.headers || {})
  };

  let response;
  try {
    response = await fetch(url, {
      ...options,
      headers
    });
  } catch (networkErr) {
    throw new Error("Unable to reach the backend server. Please verify it is running.");
  }

  const rawText = await response.text().catch(() => "");
  let data = {};
  if (rawText) {
    try {
      data = JSON.parse(rawText);
    } catch {
      data = {};
    }
  }

  if (!response.ok) {
    const errorMsg =
      data.message ||
      data.error ||
      (response.status >= 500 && !rawText
        ? "Cannot connect to backend API (HTTP 500 from proxy). Make sure the server is running on port 5000."
        : `Request failed with status ${response.status}`);
    const error = new Error(errorMsg);
    error.status = response.status;
    error.data = data;
    throw error;
  }

  return data;
}

export const api = {
  auth: {
    async register(userData) {
      return request("/api/auth/register", {
        method: "POST",
        body: JSON.stringify(userData)
      });
    },
    async login(credentials) {
      const res = await request("/api/auth/login", {
        method: "POST",
        body: JSON.stringify(credentials)
      });
      if (res.token) {
        setToken(res.token);
        setStoredUser(res.user);
      }
      return res;
    },
    async googleLogin(payload) {
      const res = await request("/api/auth/google", {
        method: "POST",
        body: JSON.stringify(payload)
      });
      if (res.token) {
        setToken(res.token);
        setStoredUser(res.user);
      }
      return res;
    },
    async forgotPassword(email) {
      return request("/api/auth/forgot-password", {
        method: "POST",
        body: JSON.stringify({ email })
      });
    },
    async resetPassword({ email, otp, newPassword }) {
      return request("/api/auth/reset-password", {
        method: "POST",
        body: JSON.stringify({ email, otp, newPassword })
      });
    },
    async getMe() {
      return request("/api/auth/me");
    }
  },

  resources: {
    async getAll(params = {}) {
      const cleanParams = Object.fromEntries(
        Object.entries(params).filter(([, v]) => v !== undefined && v !== null && v !== "")
      );
      const query = new URLSearchParams(cleanParams).toString();
      return request(`/api/resources${query ? `?${query}` : ""}`);
    },
    async getById(id) {
      return request(`/api/resources/${encodeURIComponent(id)}`);
    },
    async create(resourceData) {
      return request("/api/resources", {
        method: "POST",
        body: JSON.stringify(resourceData)
      });
    },
    async update(id, resourceData) {
      return request(`/api/resources/${encodeURIComponent(id)}`, {
        method: "PUT",
        body: JSON.stringify(resourceData)
      });
    },
    async delete(id) {
      return request(`/api/resources/${encodeURIComponent(id)}`, {
        method: "DELETE"
      });
    }
  },

  reservations: {
    async getAll(params = {}) {
      const query = new URLSearchParams(params).toString();
      return request(`/api/reservations${query ? `?${query}` : ""}`);
    },
    async getOccupiedSlots(resourceId, date) {
      return request(
        `/api/reservations/slots?resourceId=${encodeURIComponent(resourceId)}&date=${encodeURIComponent(date)}`
      );
    },
    async create(reservationData) {
      return request("/api/reservations", {
        method: "POST",
        body: JSON.stringify(reservationData)
      });
    },
    async cancel(id) {
      return request(`/api/reservations/${encodeURIComponent(id)}/cancel`, {
        method: "PUT"
      });
    }
  },

  queue: {
    async getAll(params = {}) {
      const query = new URLSearchParams(params).toString();
      return request(`/api/queue${query ? `?${query}` : ""}`);
    },
    async join(queueData) {
      return request("/api/queue", {
        method: "POST",
        body: JSON.stringify(queueData)
      });
    },
    async cancel(id) {
      return request(`/api/queue/${encodeURIComponent(id)}`, {
        method: "DELETE"
      });
    }
  },

  users: {
    async getProfile() {
      return request("/api/users/profile");
    },
    async updateProfile(profileData) {
      const res = await request("/api/users/profile", {
        method: "PUT",
        body: JSON.stringify(profileData)
      });
      if (res.data) {
        setStoredUser(res.data);
      }
      return res;
    },
    async changePassword({ currentPassword, newPassword }) {
      return request("/api/users/password", {
        method: "PUT",
        body: JSON.stringify({ currentPassword, newPassword })
      });
    },
    async getNotifications() {
      return request("/api/users/notifications");
    },
    async markNotificationRead(id) {
      return request(`/api/users/notifications/${encodeURIComponent(id)}/read`, {
        method: "PUT"
      });
    },
    async markAllNotificationsRead() {
      return request("/api/users/notifications/read-all", {
        method: "PUT"
      });
    }
  }
};

export default api;
