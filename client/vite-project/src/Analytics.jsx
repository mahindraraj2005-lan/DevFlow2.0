import { useDevFlow } from "./context/useDevFlow";
import { DEPLOY_STAGES, ISSUE_STATUS_OPTIONS, downloadFile } from "./utils/format";
import { ChartIcon, DownloadIcon } from "./components/Icons";
import PieChart from "./PieChart";

export default function Analytics() {
  const { user, projects, issues, deployments, services, notify } = useDevFlow();

  const avgProgress = projects.length
    ? Math.round(projects.reduce((sum, p) => sum + (Number(p.progress) || 0), 0) / projects.length)
    : 0;
  const resolvedCount = issues.filter((i) => i.status === "Resolved").length;
  const resolutionRate = issues.length ? Math.round((resolvedCount / issues.length) * 100) : 100;
  const okDeployCount = deployments.filter((d) => d.status === "Success").length;
  const deployRate = deployments.length
    ? Math.round((okDeployCount / deployments.length) * 100)
    : 100;
  const healthyServices = services.filter((s) => s.status === "Healthy").length;
  const uptimeRate = services.length ? Math.round((healthyServices / services.length) * 100) : 100;

  const issueStatusRows = ISSUE_STATUS_OPTIONS.map((status) => {
    const count = issues.filter((i) => i.status === status).length;
    const pct = issues.length ? Math.round((count / issues.length) * 100) : 0;
    const color =
      status === "Resolved"
        ? "var(--green)"
        : status === "In Progress"
          ? "var(--amber)"
          : "var(--red)";
    return { status, count, pct, color };
  });

  const stageRows = DEPLOY_STAGES.map((stage) => {
    const stageItems = deployments.filter((d) => d.stage === stage);
    const ok = stageItems.filter((d) => d.status === "Success").length;
    const failed = stageItems.length - ok;
    return { stage, total: stageItems.length, ok, failed };
  });
  const maxStageTotal = Math.max(1, ...stageRows.map((s) => s.total));

  const exportCsv = () => {
    const rows = [
      ["Category", "Metric", "Value"],
      ["Projects", "Total Projects", projects.length],
      ["Projects", "Average Completion %", `${avgProgress}%`],
      ["Issues", "Total Issues", issues.length],
      ["Issues", "Resolution Rate %", `${resolutionRate}%`],
      ["Deployments", "Total Deployments", deployments.length],
      ["Deployments", "Success Rate %", `${deployRate}%`],
      ["Services", "Total Services", services.length],
      ["Services", "Healthy SLA %", `${uptimeRate}%`],
    ];
    const csv = rows.map((r) => r.join(",")).join("\n");
    downloadFile(`devflow-executive-report-${Date.now()}.csv`, csv, "text/csv;charset=utf-8");
    notify("Exported CSV executive report");
  };

  const exportJson = () => {
    const payload = {
      generatedAt: new Date().toISOString(),
      workspace: user?.email,
      summary: { avgProgress, resolutionRate, deployRate, uptimeRate },
      counts: {
        projects: projects.length,
        issues: issues.length,
        deployments: deployments.length,
        services: services.length,
      },
    };
    downloadFile(`devflow-analytics-${Date.now()}.json`, JSON.stringify(payload, null, 2));
    notify("Exported JSON analytics summary");
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">
            <ChartIcon size={24} style={{ color: "var(--gold-bright)" }} />
            Executive Engineering Analytics
          </h1>
          <p className="page-subtitle">
            Cross-portfolio delivery velocity, incident resolution, and reliability benchmarks.
          </p>
        </div>

        <div className="page-actions">
          <button type="button" className="btn-secondary" onClick={exportCsv}>
            <DownloadIcon size={15} />
            Export CSV
          </button>
          <button type="button" className="btn-gold" onClick={exportJson}>
            <DownloadIcon size={15} />
            Export JSON
          </button>
        </div>
      </div>

      <div className="kpi-grid">
        {[
          { label: "Portfolio Avg Completion", val: `${avgProgress}%`, sub: `${projects.length} total projects` },
          { label: "Issue Resolution Rate", val: `${resolutionRate}%`, sub: `${resolvedCount} of ${issues.length} resolved` },
          { label: "Deployment Success Rate", val: `${deployRate}%`, sub: `${okDeployCount} successful builds` },
          { label: "Service SLA Health", val: `${uptimeRate}%`, sub: `${healthyServices} of ${services.length} nominal` },
        ].map((m) => (
          <div className="panel" key={m.label}>
            <small>{m.label}</small>
            <div className="kpi-value" style={{ marginTop: 8 }}>
              {m.val}
            </div>
            <div className="kpi-meta">{m.sub}</div>
          </div>
        ))}
      </div>

      <div className="analytics-grid">
        <PieChart issues={issues} />

        <div className="panel panel-gold">
          <div className="panel-header">
            <div>
              <h3 className="panel-title">Issue Workflow Funnel</h3>
              <small>Distribution across Open, In Progress, and Resolved states</small>
            </div>
          </div>
          <div style={{ display: "grid", gap: 16 }}>
            {issueStatusRows.map((row) => (
              <div key={row.status}>
                <div style={{ display: "flex", justifyContent: "space-between", fontSize: 13, marginBottom: 6 }}>
                  <span style={{ fontWeight: 600 }}>{row.status}</span>
                  <span className="tabular">
                    <strong>{row.count}</strong>{" "}
                    <small>({row.pct}%)</small>
                  </span>
                </div>
                <div className="progress-track" style={{ height: 10 }}>
                  <div
                    style={{
                      width: `${row.pct}%`,
                      height: "100%",
                      background: row.color,
                      borderRadius: 999,
                      transition: "width 0.45s ease",
                    }}
                  />
                </div>
              </div>
            ))}
          </div>

          <div style={{ marginTop: 28 }}>
            <div className="panel-header" style={{ marginBottom: 12 }}>
              <h3 className="panel-title">Deployment Stage Throughput</h3>
            </div>
            <div style={{ display: "grid", gap: 12 }}>
              {stageRows.map((row) => (
                <div key={row.stage}>
                  <div style={{ display: "flex", justifyContent: "space-between", fontSize: 12.5, marginBottom: 5 }}>
                    <span style={{ color: "var(--text-2)", fontWeight: 600 }}>{row.stage}</span>
                    <span className="tabular">
                      <span style={{ color: "#6ee7b7" }}>{row.ok} ok</span>
                      {row.failed > 0 && (
                        <span style={{ color: "#fca5a5", marginLeft: 8 }}>{row.failed} failed</span>
                      )}
                    </span>
                  </div>
                  <div className="progress-track" style={{ height: 8, display: "flex" }}>
                    <div
                      style={{
                        width: `${(row.ok / maxStageTotal) * 100}%`,
                        background: "var(--gold)",
                        height: "100%",
                      }}
                    />
                    <div
                      style={{
                        width: `${(row.failed / maxStageTotal) * 100}%`,
                        background: "var(--red)",
                        height: "100%",
                      }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {projects.length > 0 && (
        <div className="panel" style={{ marginTop: 18 }}>
          <div className="panel-header">
            <h3 className="panel-title">Portfolio Execution Matrix</h3>
            <small>Completion status across top initiatives</small>
          </div>
          <div className="table-wrap" style={{ border: "none", boxShadow: "none" }}>
            <table className="data-table">
              <thead>
                <tr>
                  <th>Initiative</th>
                  <th>Priority</th>
                  <th>Status</th>
                  <th>Completion</th>
                </tr>
              </thead>
              <tbody>
                {projects.slice(0, 8).map((p) => {
                  const pct = Math.min(100, Math.max(0, Number(p.progress) || 0));
                  return (
                    <tr key={p._id}>
                      <td style={{ fontWeight: 700, color: "var(--text)" }}>{p.name}</td>
                      <td>{p.priority || "Medium"}</td>
                      <td>{p.status}</td>
                      <td style={{ minWidth: 160 }}>
                        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                          <div className="progress-track" style={{ flex: 1 }}>
                            <div className="progress-fill" style={{ width: `${pct}%` }} />
                          </div>
                          <span className="tabular" style={{ fontWeight: 700, fontSize: 12 }}>
                            {pct}%
                          </span>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
