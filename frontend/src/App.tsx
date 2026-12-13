import { useEffect, useState } from "react";
import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import { Layout } from "./components/layout/Layout";
import { DashboardSkeleton } from "./components/ui/Skeletons";
import { useAuthStore } from "./store/authStore";
import type { UserRole } from "./types";
import { AdminDashboardPage } from "./pages/AdminDashboardPage";
import { ApplicationTrackerPage } from "./pages/ApplicationTrackerPage";
import { CandidateDashboardPage } from "./pages/CandidateDashboardPage";
import { CompaniesPage } from "./pages/CompaniesPage";
import { JobDetailPage } from "./pages/JobDetailPage";
import { JobDiscoveryPage } from "./pages/JobDiscoveryPage";
import { LandingPage } from "./pages/LandingPage";
import { LoginPage } from "./pages/LoginPage";
import { ProfileResumePage } from "./pages/ProfileResumePage";
import { RecruiterDashboardPage } from "./pages/RecruiterDashboardPage";
import { RegisterPage } from "./pages/RegisterPage";

function WorkspaceRoute({
  children,
  roles,
  defaultRole,
}: {
  children: React.ReactNode;
  roles: UserRole[];
  defaultRole: UserRole;
}) {
  const { user, loginDemoRole } = useAuthStore();
  const [authenticating, setAuthenticating] = useState(false);
  const [authError, setAuthError] = useState(false);

  const needsAuth = !user || !roles.includes(user.role);

  useEffect(() => {
    if (!needsAuth) return;
    let active = true;
    setAuthenticating(true);
    setAuthError(false);
    loginDemoRole(defaultRole)
      .catch(() => {
        if (active) setAuthError(true);
      })
      .finally(() => {
        if (active) setAuthenticating(false);
      });
    return () => {
      active = false;
    };
  }, [needsAuth, defaultRole, loginDemoRole]);

  if (authError) {
    return (
      <div className="max-w-xl mx-auto px-4 py-16 text-center space-y-4">
        <div className="hf-card rounded-3xl p-8 space-y-3">
          <h2 className="font-display text-xl font-bold text-hf-text">
            Backend API Not Reachable
          </h2>
          <p className="text-xs text-hf-muted">
            Ensure Django is running on port 8000 (or run <code>npm run dev</code> in{" "}
            <code>frontend/</code> to auto-start both servers).
          </p>
          <button
            onClick={() => window.location.reload()}
            className="px-5 py-2.5 rounded-xl hf-gradient-bg text-white text-xs font-bold shadow-glow"
          >
            Retry Connection
          </button>
        </div>
      </div>
    );
  }

  if (needsAuth || authenticating) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
        <DashboardSkeleton />
      </div>
    );
  }

  return <>{children}</>;
}

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route element={<Layout />}>
          <Route path="/" element={<LandingPage />} />
          <Route path="/jobs" element={<JobDiscoveryPage />} />
          <Route path="/jobs/:id" element={<JobDetailPage />} />
          <Route path="/companies" element={<CompaniesPage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />

          <Route
            path="/dashboard"
            element={
              <WorkspaceRoute roles={["candidate", "admin"]} defaultRole="candidate">
                <CandidateDashboardPage />
              </WorkspaceRoute>
            }
          />
          <Route
            path="/applications"
            element={
              <WorkspaceRoute roles={["candidate", "admin"]} defaultRole="candidate">
                <ApplicationTrackerPage />
              </WorkspaceRoute>
            }
          />
          <Route
            path="/profile"
            element={
              <WorkspaceRoute roles={["candidate", "admin"]} defaultRole="candidate">
                <ProfileResumePage />
              </WorkspaceRoute>
            }
          />
          <Route
            path="/recruiter"
            element={
              <WorkspaceRoute roles={["recruiter", "admin"]} defaultRole="recruiter">
                <RecruiterDashboardPage />
              </WorkspaceRoute>
            }
          />
          <Route
            path="/admin"
            element={
              <WorkspaceRoute roles={["admin"]} defaultRole="admin">
                <AdminDashboardPage />
              </WorkspaceRoute>
            }
          />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}
