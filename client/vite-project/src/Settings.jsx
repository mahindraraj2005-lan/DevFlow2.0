import { useState } from "react";
import { api, API_BASE, extractErrorMessage } from "./api/client";
import { useDevFlow } from "./context/useDevFlow";
import { downloadFile, timeAgo } from "./utils/format";
import {
  DownloadIcon,
  LogoutIcon,
  RefreshIcon,
  SettingsIcon,
  ShieldIcon,
} from "./components/Icons";

export default function Settings() {
  const {
    user,
    theme,
    setTheme,
    density,
    setDensity,
    projects,
    issues,
    deployments,
    services,
    lastSynced,
    notify,
    logout,
  } = useDevFlow();

  const [healthResult, setHealthResult] = useState(null);
  const [checking, setChecking] = useState(false);

  const checkHealth = async () => {
    setChecking(true);
    const t0 = performance.now();
    try {
      const { data } = await api.get("/health");
      const latency = Math.round(performance.now() - t0);
      setHealthResult({ ok: true, latency, ...data });
      notify(`API healthy (${latency}ms, DB ${data.db})`, "info");
    } catch (err) {
      setHealthResult({ ok: false, error: extractErrorMessage(err, "Health check failed") });
      notify("API health probe failed", "error");
    } finally {
      setChecking(false);
    }
  };

  const exportBackup = () => {
    const snapshot = {
      exportedAt: new Date().toISOString(),
      workspaceUser: user,
      projects,
      issues,
      deployments,
      services,
    };
    downloadFile(`devflow-workspace-backup-${Date.now()}.json`, JSON.stringify(snapshot, null, 2));
    notify("Downloaded full workspace JSON snapshot");
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">
            <SettingsIcon size={24} style={{ color: "var(--gold-bright)" }} />
            Workspace Settings & Governance
          </h1>
          <p className="page-subtitle">
            Manage executive theme preferences, API diagnostics, and data portability.
          </p>
        </div>
      </div>

      <div className="analytics-grid">
        <div className="panel panel-gold">
          <div className="panel-header">
            <h3 className="panel-title">
              <ShieldIcon size={17} style={{ color: "var(--gold-bright)" }} />
              Identity & Tenant Scope
            </h3>
            <span className="badge badge-gold">Isolated Scope</span>
          </div>

          <div style={{ display: "grid", gap: 12, fontSize: 13.5 }}>
            <div>
              <small>Executive Name</small>
              <div style={{ fontWeight: 700, marginTop: 2 }}>{user?.name}</div>
            </div>
            <div>
              <small>Workspace Email Header (x-user-email)</small>
              <div className="mono" style={{ fontWeight: 600, marginTop: 2, color: "var(--gold-bright)" }}>
                {user?.email}
              </div>
            </div>
            <div>
              <small>Last Synchronized</small>
              <div style={{ marginTop: 2 }}>{lastSynced ? timeAgo(lastSynced) : "Not synced yet"}</div>
            </div>
          </div>

          <div style={{ marginTop: 20, display: "flex", gap: 10, flexWrap: "wrap" }}>
            <button type="button" className="btn-secondary" onClick={exportBackup}>
              <DownloadIcon size={15} />
              Export Workspace Backup
            </button>
            <button type="button" className="btn-danger" onClick={logout}>
              <LogoutIcon size={15} />
              Sign Out
            </button>
          </div>
        </div>

        <div className="panel">
          <div className="panel-header">
            <h3 className="panel-title">Corporate Theme & Density</h3>
          </div>

          <div style={{ display: "grid", gap: 18 }}>
            <div>
              <label style={{ display: "block", marginBottom: 8 }}>Color Theme</label>
              <div className="tabs" style={{ width: "100%" }}>
                <button
                  type="button"
                  className={`tab-btn ${theme === "navy-gold" ? "active" : ""}`}
                  style={{ flex: 1 }}
                  onClick={() => {
                    setTheme("navy-gold");
                    notify("Applied Executive Navy & Gold theme", "info");
                  }}
                >
                  Executive Navy & Gold
                </button>
                <button
                  type="button"
                  className={`tab-btn ${theme === "obsidian-gold" ? "active" : ""}`}
                  style={{ flex: 1 }}
                  onClick={() => {
                    setTheme("obsidian-gold");
                    notify("Applied Obsidian & Gold theme", "info");
                  }}
                >
                  Obsidian & Gold
                </button>
              </div>
            </div>

            <div>
              <label style={{ display: "block", marginBottom: 8 }}>Interface Density</label>
              <div className="tabs" style={{ width: "100%" }}>
                <button
                  type="button"
                  className={`tab-btn ${density === "comfortable" ? "active" : ""}`}
                  style={{ flex: 1 }}
                  onClick={() => setDensity("comfortable")}
                >
                  Comfortable
                </button>
                <button
                  type="button"
                  className={`tab-btn ${density === "compact" ? "active" : ""}`}
                  style={{ flex: 1 }}
                  onClick={() => setDensity("compact")}
                >
                  Compact Executive
                </button>
              </div>
            </div>
          </div>
        </div>

        <div className="panel" style={{ gridColumn: "1 / -1" }}>
          <div className="panel-header">
            <div>
              <h3 className="panel-title">API & Database Connectivity Diagnostic</h3>
              <small className="mono">{API_BASE}</small>
            </div>
            <button type="button" className="btn-gold" onClick={checkHealth} disabled={checking}>
              <RefreshIcon size={15} />
              {checking ? "Checking..." : "Run Diagnostic"}
            </button>
          </div>

          {healthResult ? (
            <div style={{ display: "flex", gap: 16, flexWrap: "wrap", alignItems: "center" }}>
              <span className={`badge ${healthResult.ok ? "badge-green" : "badge-red"}`}>
                {healthResult.ok ? "Endpoint Reachable" : "Connection Failed"}
              </span>
              {healthResult.ok ? (
                <>
                  <small className="tabular">
                    Latency: <strong style={{ color: "var(--text)" }}>{healthResult.latency} ms</strong>
                  </small>
                  <small>
                    MongoDB State:{" "}
                    <strong style={{ color: healthResult.db === "connected" ? "#6ee7b7" : "#fca5a5" }}>
                      {healthResult.db}
                    </strong>
                  </small>
                  <small className="mono">Checked at {healthResult.timestamp}</small>
                </>
              ) : (
                <small style={{ color: "#fca5a5" }}>{healthResult.error}</small>
              )}
            </div>
          ) : (
            <small>Run diagnostic to verify API response latency and MongoDB connection state.</small>
          )}
        </div>
      </div>
    </div>
  );
}
