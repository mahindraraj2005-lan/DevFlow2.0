import { useEffect, useRef, useState } from "react";
import { NavLink, Navigate, Route, Routes, useNavigate } from "react-router-dom";
import "./App.css";
import { useDevFlow } from "./context/useDevFlow";
import { timeAgo } from "./utils/format";
import {
  ActivityIcon,
  AlertTriangleIcon,
  BellIcon,
  BrandLogoIcon,
  BugIcon,
  ChartIcon,
  DashboardIcon,
  FolderIcon,
  LogoutIcon,
  RefreshIcon,
  RocketIcon,
  SettingsIcon,
  ShieldIcon,
  SidebarToggleIcon,
} from "./components/Icons";
import ToastContainer from "./components/ToastContainer";
import SearchBar from "./SearchBar";
import Login from "./Login";
import Dashboard from "./Dashboard";
import Projects from "./project";
import Issues from "./Issues";
import Deployments from "./Deployment";
import Services from "./Service";
import Analytics from "./Analytics";
import Settings from "./Settings";

export default function App() {
  const {
    user,
    issues,
    services,
    loading,
    syncing,
    lastSynced,
    apiError,
    toasts,
    dismissToast,
    refreshAll,
    logout,
  } = useDevFlow();

  const [collapsed, setCollapsed] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const bellRef = useRef(null);
  const nav = useNavigate();

  useEffect(() => {
    const onDocClick = (e) => {
      if (bellRef.current && !bellRef.current.contains(e.target)) {
        setNotifOpen(false);
      }
    };
    document.addEventListener("mousedown", onDocClick);
    return () => document.removeEventListener("mousedown", onDocClick);
  }, []);

  if (!user) return <Login />;

  const openIssues = issues.filter((i) => i.status !== "Resolved");
  const alertServices = services.filter((s) => s.status !== "Healthy");
  const downServicesCount = services.filter((s) => s.status === "Down").length;
  const openCount = openIssues.length;
  const totalAlerts = openCount + alertServices.length;
  const initial = user.name?.trim()?.[0]?.toUpperCase() || "U";

  const systemDotClass = apiError || downServicesCount > 0
    ? "down"
    : alertServices.length > 0
      ? "warn"
      : "";
  const systemLabel = apiError
    ? "API Offline"
    : downServicesCount > 0
      ? `${downServicesCount} Service Down`
      : alertServices.length > 0
        ? `${alertServices.length} Warning`
        : "Systems Operational";

  return (
    <div className="app-shell" key={user.email}>
      <aside className={`sidebar ${collapsed ? "collapsed" : ""}`}>
        <div className="brand-row">
          <NavLink to="/" className="brand-link">
            <BrandLogoIcon size={30} />
            {!collapsed && (
              <div className="brand-text">
                <span className="brand-name">DevFlow</span>
                <span className="brand-tag">Enterprise Ops</span>
              </div>
            )}
          </NavLink>
          {!collapsed && (
            <button
              type="button"
              className="btn-icon"
              onClick={() => setCollapsed(true)}
              title="Collapse navigation"
              aria-label="Collapse navigation"
            >
              <SidebarToggleIcon size={16} />
            </button>
          )}
        </div>

        <div className="nav-section-label">Operations</div>
        <nav className="nav-menu" aria-label="Main navigation">
          <NavLink to="/" end className={({ isActive }) => `nav-item ${isActive ? "active" : ""}`}>
            <DashboardIcon size={18} />
            <span className="nav-label">Dashboard</span>
          </NavLink>
          <NavLink to="/projects" className={({ isActive }) => `nav-item ${isActive ? "active" : ""}`}>
            <FolderIcon size={18} />
            <span className="nav-label">Projects</span>
          </NavLink>
          <NavLink to="/issues" className={({ isActive }) => `nav-item ${isActive ? "active" : ""}`}>
            <BugIcon size={18} />
            <span className="nav-label">Issues</span>
            {openCount > 0 && <span className="nav-count">{openCount}</span>}
          </NavLink>
          <NavLink to="/deployments" className={({ isActive }) => `nav-item ${isActive ? "active" : ""}`}>
            <RocketIcon size={18} />
            <span className="nav-label">Deployments</span>
          </NavLink>
          <NavLink to="/services" className={({ isActive }) => `nav-item ${isActive ? "active" : ""}`}>
            <ActivityIcon size={18} />
            <span className="nav-label">Services</span>
          </NavLink>
        </nav>

        <div className="nav-section-label" style={{ marginTop: 12 }}>
          Governance
        </div>
        <nav className="nav-menu" aria-label="Governance navigation">
          <NavLink to="/analytics" className={({ isActive }) => `nav-item ${isActive ? "active" : ""}`}>
            <ChartIcon size={18} />
            <span className="nav-label">Analytics</span>
          </NavLink>
          <NavLink to="/settings" className={({ isActive }) => `nav-item ${isActive ? "active" : ""}`}>
            <SettingsIcon size={18} />
            <span className="nav-label">Settings</span>
          </NavLink>
        </nav>

        <div className="sidebar-promo">
          <div className="sidebar-promo-head">
            <ShieldIcon size={14} />
            <span>Isolated Tenant Scope</span>
          </div>
          <p>Scoped engineering telemetry, release gates, and portfolio SLA tracking.</p>
        </div>

        <div className="sidebar-user">
          <div className="avatar" title={user.name}>
            {initial}
          </div>
          <div className="sidebar-user-meta">
            <div className="sidebar-user-name">{user.name}</div>
            <div className="sidebar-user-email">{user.email}</div>
          </div>
        </div>
      </aside>

      <div className="main-area">
        <header className="topbar">
          <div className="topbar-left">
            {collapsed && (
              <button
                type="button"
                className="btn-icon"
                onClick={() => setCollapsed(false)}
                title="Expand navigation"
                aria-label="Expand navigation"
              >
                <SidebarToggleIcon size={16} />
              </button>
            )}
            <SearchBar />
          </div>

          <div className="topbar-right">
            <div
              className="status-pill"
              title={lastSynced ? `Last synced ${timeAgo(lastSynced)}` : "Checking status"}
            >
              <span className={`status-dot ${systemDotClass}`} />
              <span>{systemLabel}</span>
            </div>

            <button
              type="button"
              className="btn-icon"
              onClick={() => refreshAll(false)}
              disabled={syncing}
              title="Synchronize workspace data"
              aria-label="Synchronize workspace data"
            >
              <RefreshIcon
                size={16}
                style={{
                  transition: "transform 0.6s ease",
                  transform: syncing ? "rotate(360deg)" : "none",
                }}
              />
            </button>

            <div className="bell-wrap" ref={bellRef}>
              <button
                type="button"
                className="btn-icon bell-btn"
                onClick={() => setNotifOpen((v) => !v)}
                aria-label="Notifications"
                title="Open alerts & notifications"
              >
                <BellIcon size={17} />
                {totalAlerts > 0 && <span className="bell-count">{totalAlerts}</span>}
              </button>

              {notifOpen && (
                <div className="notif-menu">
                  <div className="notif-head">
                    <strong>Active Alerts ({totalAlerts})</strong>
                    <small>{lastSynced ? `Synced ${timeAgo(lastSynced)}` : ""}</small>
                  </div>
                  {totalAlerts === 0 ? (
                    <div className="notif-empty">
                      All systems nominal. No unresolved issues or service alerts.
                    </div>
                  ) : (
                    <div className="notif-list">
                      {openIssues.slice(0, 8).map((iss) => (
                        <button
                          key={iss._id}
                          type="button"
                          className="notif-item"
                          onClick={() => {
                            setNotifOpen(false);
                            nav(`/issues?focus=${encodeURIComponent(iss._id)}`);
                          }}
                        >
                          <BugIcon size={15} style={{ color: "var(--gold-bright)", marginTop: 2, flexShrink: 0 }} />
                          <div className="notif-item-meta">
                            <span className="notif-item-title">{iss.title}</span>
                            <span className="notif-item-sub">
                              {iss.priority} · {iss.status}
                              {iss.project?.name ? ` · ${iss.project.name}` : ""}
                            </span>
                          </div>
                        </button>
                      ))}
                      {alertServices.map((srv) => (
                        <button
                          key={srv._id}
                          type="button"
                          className="notif-item"
                          onClick={() => {
                            setNotifOpen(false);
                            nav(`/services?focus=${encodeURIComponent(srv._id)}`);
                          }}
                        >
                          <AlertTriangleIcon
                            size={15}
                            style={{
                              color: srv.status === "Down" ? "var(--red)" : "var(--amber)",
                              marginTop: 2,
                              flexShrink: 0,
                            }}
                          />
                          <div className="notif-item-meta">
                            <span className="notif-item-title">{srv.name}</span>
                            <span className="notif-item-sub">Service {srv.status}</span>
                          </div>
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>

            <button type="button" className="btn-secondary btn-sm" onClick={logout}>
              <LogoutIcon size={15} />
              <span className="logout-text">Sign Out</span>
            </button>
          </div>
        </header>

        <main className="content">
          {apiError && (
            <div className="alert-banner">
              <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                <AlertTriangleIcon size={17} />
                <span>
                  Backend connection warning: {apiError}. Ensure the DevFlow API server is running on
                  port 5000.
                </span>
              </div>
              <button type="button" className="btn-secondary btn-sm" onClick={() => refreshAll(false)}>
                Retry
              </button>
            </div>
          )}

          {loading ? (
            <div className="panel" style={{ textAlign: "center", padding: 48 }}>
              <p style={{ color: "var(--gold-bright)", fontWeight: 700 }}>
                Initializing Executive Workspace...
              </p>
              <small>Synchronizing projects, issues, pipelines, and service telemetry</small>
            </div>
          ) : (
            <Routes>
              <Route path="/" element={<Dashboard />} />
              <Route path="/projects" element={<Projects />} />
              <Route path="/issues" element={<Issues />} />
              <Route path="/deployments" element={<Deployments />} />
              <Route path="/services" element={<Services />} />
              <Route path="/analytics" element={<Analytics />} />
              <Route path="/settings" element={<Settings />} />
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          )}
        </main>

        <nav className="bottomnav" aria-label="Mobile navigation">
          <NavLink to="/" end>
            <DashboardIcon size={18} />
            <span>Home</span>
          </NavLink>
          <NavLink to="/projects">
            <FolderIcon size={18} />
            <span>Projects</span>
          </NavLink>
          <NavLink to="/issues">
            <BugIcon size={18} />
            <span>Issues</span>
          </NavLink>
          <NavLink to="/deployments">
            <RocketIcon size={18} />
            <span>Deploy</span>
          </NavLink>
          <NavLink to="/services">
            <ActivityIcon size={18} />
            <span>Services</span>
          </NavLink>
          <NavLink to="/analytics">
            <ChartIcon size={18} />
            <span>Analytics</span>
          </NavLink>
          <NavLink to="/settings">
            <SettingsIcon size={18} />
            <span>Settings</span>
          </NavLink>
        </nav>
      </div>

      <ToastContainer toasts={toasts} onDismiss={dismissToast} />
    </div>
  );
}
