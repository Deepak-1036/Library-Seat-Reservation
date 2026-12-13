import { BrowserRouter, Navigate, Route, Routes, useLocation } from "react-router-dom";
import ProtectedRoute from "./components/ProtectedRoute";
import { AuthProvider } from "./context/AuthContext";
import AboutPage from "./pages/AboutPage";
import DashboardPage from "./pages/DashboardPage";
import HelpPage from "./pages/HelpPage";
import HistoryPage from "./pages/HistoryPage";
import HomePage from "./pages/HomePage";
import LoginPage from "./pages/LoginPage";
import NotificationsPage from "./pages/NotificationsPage";
import ProfilePage from "./pages/ProfilePage";
import QueuePage from "./pages/QueuePage";
import RegisterPage from "./pages/RegisterPage";
import ReservationsPage from "./pages/ReservationsPage";
import ResourcesPage from "./pages/ResourcesPage";

function RedirectWithQuery({ to }) {
  const { search } = useLocation();
  return <Navigate to={`${to}${search}`} replace />;
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/about" element={<AboutPage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />

          <Route
            path="/dashboard"
            element={
              <ProtectedRoute>
                <DashboardPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/resources"
            element={
              <ProtectedRoute>
                <ResourcesPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/reservations"
            element={
              <ProtectedRoute>
                <ReservationsPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/queue"
            element={
              <ProtectedRoute>
                <QueuePage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/history"
            element={
              <ProtectedRoute>
                <HistoryPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/notifications"
            element={
              <ProtectedRoute>
                <NotificationsPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/profile"
            element={
              <ProtectedRoute>
                <ProfilePage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/help"
            element={
              <ProtectedRoute>
                <HelpPage />
              </ProtectedRoute>
            }
          />

          {/* .htm redirect aliases for backwards compatibility */}
          <Route path="/index.htm" element={<RedirectWithQuery to="/" />} />
          <Route path="/about.htm" element={<RedirectWithQuery to="/about" />} />
          <Route path="/login.htm" element={<RedirectWithQuery to="/login" />} />
          <Route path="/register.htm" element={<RedirectWithQuery to="/register" />} />
          <Route path="/dashboard.htm" element={<RedirectWithQuery to="/dashboard" />} />
          <Route path="/resources.htm" element={<RedirectWithQuery to="/resources" />} />
          <Route path="/reservations.htm" element={<RedirectWithQuery to="/reservations" />} />
          <Route path="/queue.htm" element={<RedirectWithQuery to="/queue" />} />
          <Route path="/history.htm" element={<RedirectWithQuery to="/history" />} />
          <Route path="/notifications.htm" element={<RedirectWithQuery to="/notifications" />} />
          <Route path="/profile.htm" element={<RedirectWithQuery to="/profile" />} />
          <Route path="/help.htm" element={<RedirectWithQuery to="/help" />} />

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}
