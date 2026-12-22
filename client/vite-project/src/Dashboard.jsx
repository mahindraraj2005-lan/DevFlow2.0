import { Fragment, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useDevFlow } from "./context/useDevFlow";
import { DEPLOY_STAGES, getGreeting, timeAgo } from "./utils/format";
import {
  ActivityIcon,
  BugIcon,
  CheckCircleIcon,
  FolderIcon,
  PlusIcon,
  RocketIcon,
  ServerIcon,
} from "./components/Icons";

function buildLast7Days() {
  const days = [];
  const now = new Date();
  for (let offset = 6; offset >= 0; offset -= 1) {
    const d = new Date(now);
    d.setHours(0, 0, 0, 0);
    d.setDate(d.getDate() - offset);
    days.push({
      key: `${d.getFullYear()}-${d.getMonth()}-${d.getDate()}`,
      label: d.toLocaleDateString(undefined, { weekday: "short" }),
      shortDate: d.toLocaleDateString(undefined, { month: "short", day: "numeric" }),
    });
  }
  return days;
}

function toDayKey(dateInput) {
  if (!dateInput) return "";
  const d = new Date(dateInput);
  if (Number.isNaN(d.getTime())) return "";
  return `${d.getFullYear()}-${d.getMonth()}-${d.getDate()}`;
}

function Sparkline({ data, color, id }) {
  const max = Math.max(1, ...data);
  const pts = data.map((n, idx) => `${idx * 14},${32 - (n / max) * 26}`).join(" ");
  return (
    <svg viewBox="0 0 84 36" width="88" height="36" aria-hidden="true">
      <defs>
        <linearGradient id={id} x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stopColor={color} stopOpacity="0.38" />
          <stop offset="1" stopColor={color} stopOpacity="0" />
        </linearGradient>
      </defs>
      <polygon points={`0,36 ${pts} 84,36`} fill={`url(#${id})`} />
      <polyline points={pts} fill="none" stroke={color} strokeWidth="2.2" strokeLinecap="round" />
    </svg>
  );
}

function VelocityChart({ days, deploySeries, issueSeries, mode }) {
  const [hoverIdx, setHoverIdx] = useState(null);
  const max = Math.max(
    4,
    ...(mode !== "issues" ? deploySeries : [0]),
    ...(mode !== "deployments" ? issueSeries : [0])
  );
  const yTicks = [max, Math.round(max * 0.66), Math.round(max * 0.33), 0];

  const getCoords = (series) =>
    series.map((n, idx) => ({
      x: 56 + idx * 86,
      y: 168 - (n / max) * 142,
      val: n,
    }));

  const depPts = getCoords(deploySeries);
  const issPts = getCoords(issueSeries);
  const toPolyline = (pts) => pts.map((p) => `${p.x},${p.y}`).join(" ");

  return (
    <div style={{ position: "relative" }}>
      <svg viewBox="0 0 620 206" style={{ width: "100%", display: "block" }}>
        <defs>
          <linearGradient id="velGold" x1="0" x2="0" y1="0" y2="1">
            <stop offset="0" stopColor="#d4af37" stopOpacity="0.36" />
            <stop offset="1" stopColor="#d4af37" stopOpacity="0" />
          </linearGradient>
          <linearGradient id="velNavy" x1="0" x2="0" y1="0" y2="1">
            <stop offset="0" stopColor="#3b82f6" stopOpacity="0.32" />
            <stop offset="1" stopColor="#3b82f6" stopOpacity="0" />
          </linearGradient>
        </defs>

        {yTicks.map((tick, idx) => {
          const y = 26 + idx * 47.3;
          return (
            <g key={idx}>
              <line
                x1="46"
                x2="585"
                y1={y}
                y2={y}
                stroke="rgba(148, 175, 224, 0.14)"
                strokeDasharray={idx === 3 ? undefined : "4 4"}
              />
              <text x="36" y={y + 4} fontSize="10.5" fill="#8ea4ca" textAnchor="end">
                {tick}
              </text>
            </g>
          );
        })}

        {hoverIdx !== null && (
          <line
            x1={56 + hoverIdx * 86}
            x2={56 + hoverIdx * 86}
            y1="22"
            y2="168"
            stroke="rgba(212, 175, 55, 0.45)"
            strokeWidth="1.2"
          />
        )}

        {mode !== "issues" && (
          <>
            <polygon points={`56,168 ${toPolyline(depPts)} 572,168`} fill="url(#velGold)" />
            <polyline
              points={toPolyline(depPts)}
              fill="none"
              stroke="#d4af37"
              strokeWidth="2.8"
              strokeLinejoin="round"
            />
            {depPts.map((p, idx) => (
              <circle
                key={`d-${idx}`}
                cx={p.x}
                cy={p.y}
                r={hoverIdx === idx ? 5.5 : 3.8}
                fill="#f2d472"
                stroke="#07122a"
                strokeWidth="1.5"
              />
            ))}
          </>
        )}

        {mode !== "deployments" && (
          <>
            <polygon points={`56,168 ${toPolyline(issPts)} 572,168`} fill="url(#velNavy)" />
            <polyline
              points={toPolyline(issPts)}
              fill="none"
              stroke="#3b82f6"
              strokeWidth="2.8"
              strokeLinejoin="round"
            />
            {issPts.map((p, idx) => (
              <circle
                key={`i-${idx}`}
                cx={p.x}
                cy={p.y}
                r={hoverIdx === idx ? 5.5 : 3.8}
                fill="#60a5fa"
                stroke="#07122a"
                strokeWidth="1.5"
              />
            ))}
          </>
        )}

        {days.map((d, idx) => (
          <g
            key={d.key}
            onMouseEnter={() => setHoverIdx(idx)}
            onMouseLeave={() => setHoverIdx(null)}
            style={{ cursor: "pointer" }}
          >
            <rect x={56 + idx * 86 - 42} y="16" width="84" height="176" fill="transparent" />
            <text
              x={56 + idx * 86}
              y="192"
              fontSize="11.5"
              fontWeight={hoverIdx === idx ? "700" : "500"}
              fill={hoverIdx === idx ? "#f2d472" : "#8ea4ca"}
              textAnchor="middle"
            >
              {d.label}
            </text>
          </g>
        ))}
      </svg>

      {hoverIdx !== null && (
        <div
          style={{
            position: "absolute",
            top: 8,
            right: 12,
            background: "rgba(7, 17, 39, 0.94)",
            border: "1px solid var(--line)",
            borderRadius: 10,
            padding: "8px 12px",
            fontSize: 12,
            pointerEvents: "none",
            boxShadow: "var(--shadow-md)",
          }}
        >
          <div style={{ fontWeight: 700, color: "var(--gold-bright)", marginBottom: 4 }}>
            {days[hoverIdx].shortDate}
          </div>
          {mode !== "issues" && (
            <div style={{ color: "var(--text-2)" }}>
              Deployments: <b className="tabular">{deploySeries[hoverIdx]}</b>
            </div>
          )}
          {mode !== "deployments" && (
            <div style={{ color: "var(--text-2)" }}>
              Issues Logged: <b className="tabular">{issueSeries[hoverIdx]}</b>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

function ServiceDonut({ healthy, warning, down, total }) {
  const pct = total ? Math.round((healthy / total) * 100) : 0;
  const r = 46;
  const circ = 2 * Math.PI * r;
  const hLen = total ? (healthy / total) * circ : 0;
  const wLen = total ? (warning / total) * circ : 0;
  const dLen = total ? (down / total) * circ : 0;

  return (
    <div style={{ display: "flex", alignItems: "center", gap: 22, flexWrap: "wrap" }}>
      <div style={{ position: "relative", width: 122, height: 122, flexShrink: 0 }}>
        <svg width="122" height="122" viewBox="0 0 122 122">
          <circle
            cx="61"
            cy="61"
            r={r}
            fill="none"
            stroke="rgba(142, 164, 202, 0.16)"
            strokeWidth="12"
          />
          {total > 0 && (
            <g transform="rotate(-90 61 61)">
              {healthy > 0 && (
                <circle
                  cx="61"
                  cy="61"
                  r={r}
                  fill="none"
                  stroke="#10b981"
                  strokeWidth="12"
                  strokeDasharray={`${hLen} ${circ}`}
                  strokeDashoffset={0}
                />
              )}
              {warning > 0 && (
                <circle
                  cx="61"
                  cy="61"
                  r={r}
                  fill="none"
                  stroke="#f59e0b"
                  strokeWidth="12"
                  strokeDasharray={`${wLen} ${circ}`}
                  strokeDashoffset={-hLen}
                />
              )}
              {down > 0 && (
                <circle
                  cx="61"
                  cy="61"
                  r={r}
                  fill="none"
                  stroke="#ef4444"
                  strokeWidth="12"
                  strokeDasharray={`${dLen} ${circ}`}
                  strokeDashoffset={-(hLen + wLen)}
                />
              )}
            </g>
          )}
        </svg>
        <div
          style={{
            position: "absolute",
            inset: 0,
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <span className="tabular" style={{ fontSize: 23, fontWeight: 800, color: "var(--text)" }}>
            {pct}%
          </span>
          <small style={{ fontSize: 10.5 }}>SLA Health</small>
        </div>
      </div>

      <div style={{ flex: 1, display: "grid", gap: 9, minWidth: 130 }}>
        {[
          { label: "Healthy", count: healthy, color: "#10b981" },
          { label: "Warning", count: warning, color: "#f59e0b" },
          { label: "Down", count: down, color: "#ef4444" },
        ].map((row) => (
          <div
            key={row.label}
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              fontSize: 13,
            }}
          >
            <span style={{ display: "flex", alignItems: "center", gap: 8, color: "var(--text-2)" }}>
              <span
                style={{ width: 8, height: 8, borderRadius: "50%", background: row.color }}
              />
              {row.label}
            </span>
            <strong className="tabular">{row.count}</strong>
          </div>
        ))}
      </div>
    </div>
  );
}

const STAGE_ICONS = [FolderIcon, CheckCircleIcon, ServerIcon, RocketIcon];

export default function Dashboard() {
  const nav = useNavigate();
  const { user, projects, issues, deployments, services } = useDevFlow();
  const [chartMode, setChartMode] = useState("both");
  const [selectedProjectId, setSelectedProjectId] = useState("");

  const days = useMemo(() => buildLast7Days(), []);

  const countByDay = (list, field) => {
    const counts = Object.fromEntries(days.map((d) => [d.key, 0]));
    for (const item of list) {
      const k = toDayKey(item[field] || item.createdAt);
      if (k in counts) counts[k] += 1;
    }
    return days.map((d) => counts[d.key]);
  };

  const openIssues = issues.filter((i) => i.status !== "Resolved");
  const criticalIssues = openIssues.filter((i) => i.priority === "Critical" || i.priority === "High");
  const okDeps = deployments.filter((d) => d.status === "Success");
  const deployRate = deployments.length
    ? Math.round((okDeps.length / deployments.length) * 100)
    : 100;

  const healthyCount = services.filter((s) => s.status === "Healthy").length;
  const warnCount = services.filter((s) => s.status === "Warning").length;
  const downCount = services.filter((s) => s.status === "Down").length;
  const slaPct = services.length ? Math.round((healthyCount / services.length) * 100) : 100;

  const deploySeries = countByDay(deployments, "deployedAt");
  const issueSeries = countByDay(issues, "createdAt");

  const kpis = [
    {
      label: "Active Portfolio",
      value: projects.length,
      meta: `${projects.filter((p) => p.status === "Completed").length} completed initiatives`,
      color: "#d4af37",
      bg: "var(--gold-soft)",
      icon: FolderIcon,
      data: countByDay(projects, "createdAt"),
      to: "/projects",
    },
    {
      label: "Open Issues",
      value: openIssues.length,
      meta: `${criticalIssues.length} high / critical priority`,
      color: "#ef4444",
      bg: "var(--red-soft)",
      icon: BugIcon,
      data: countByDay(openIssues, "createdAt"),
      to: "/issues",
    },
    {
      label: "Service Availability",
      value: `${slaPct}%`,
      meta: `${healthyCount} of ${services.length} services healthy`,
      color: "#10b981",
      bg: "var(--green-soft)",
      icon: ActivityIcon,
      data: countByDay(
        services.filter((s) => s.status === "Healthy"),
        "createdAt"
      ),
      to: "/services",
    },
    {
      label: "Successful Releases",
      value: okDeps.length,
      meta: `${deployRate}% deployment success rate`,
      color: "#3b82f6",
      bg: "var(--navy-accent-soft)",
      icon: RocketIcon,
      data: countByDay(okDeps, "deployedAt"),
      to: "/deployments",
    },
  ];

  const activity = [
    ...deployments.map((x) => ({
      id: `d-${x._id}`,
      title: `Deployment ${x.status === "Success" ? "Succeeded" : "Failed"}`,
      sub: `${x.project?.name || "Unassigned"} · ${x.version} → ${x.stage}`,
      at: x.deployedAt || x.createdAt,
      color: x.status === "Success" ? "#10b981" : "#ef4444",
      path: `/deployments?focus=${encodeURIComponent(x._id)}`,
    })),
    ...issues.map((x) => ({
      id: `i-${x._id}`,
      title: `Issue ${x.status === "Resolved" ? "Resolved" : "Logged"}`,
      sub: `${x.title}${x.project?.name ? ` · ${x.project.name}` : ""}`,
      at: x.createdAt,
      color: x.status === "Resolved" ? "#10b981" : "#f59e0b",
      path: `/issues?focus=${encodeURIComponent(x._id)}`,
    })),
    ...projects.map((x) => ({
      id: `p-${x._id}`,
      title: `Project ${x.name}`,
      sub: `${x.priority} priority · ${x.progress ?? 0}% complete`,
      at: x.createdAt,
      color: "#d4af37",
      path: `/projects?focus=${encodeURIComponent(x._id)}`,
    })),
  ]
    .sort((a, b) => new Date(b.at) - new Date(a.at))
    .slice(0, 6);

  // Latest deployment for pipeline tracker (filtered by selected project if chosen)
  const latestDeploy = useMemo(() => {
    const pool = selectedProjectId
      ? deployments.filter((d) => (d.project?._id || d.project) === selectedProjectId)
      : deployments;
    return [...pool].sort(
      (a, b) => new Date(b.deployedAt || b.createdAt) - new Date(a.deployedAt || a.createdAt)
    )[0];
  }, [deployments, selectedProjectId]);

  const currentStageIdx = latestDeploy ? DEPLOY_STAGES.indexOf(latestDeploy.stage) : -1;
  const deploySucceeded = latestDeploy?.status === "Success";

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">
            {getGreeting()}, <span className="page-title-gold">{user?.name || "Executive"}</span>
          </h1>
          <p className="page-subtitle">
            Executive engineering telemetry across {projects.length} projects,{" "}
            {deployments.length} releases, and {services.length} monitored services.
          </p>
        </div>
        <div className="page-actions">
          <button type="button" className="btn-secondary" onClick={() => nav("/analytics")}>
            View Analytics
          </button>
          <button type="button" className="btn-gold" onClick={() => nav("/projects")}>
            <PlusIcon size={16} />
            New Project
          </button>
        </div>
      </div>

      <div className="kpi-grid">
        {kpis.map((item, idx) => {
          const Icon = item.icon;
          return (
            <div
              key={item.label}
              className="kpi-card"
              onClick={() => nav(item.to)}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === "Enter") nav(item.to);
              }}
            >
              <div className="kpi-top">
                <span className="kpi-label">{item.label}</span>
                <div className="kpi-icon" style={{ background: item.bg, color: item.color }}>
                  <Icon size={17} />
                </div>
              </div>
              <div className="kpi-bottom">
                <div>
                  <div className="kpi-value">{item.value}</div>
                  <div className="kpi-meta">{item.meta}</div>
                </div>
                <Sparkline data={item.data} color={item.color} id={`kpi-spark-${idx}`} />
              </div>
            </div>
          );
        })}
      </div>

      <div className="dash-row-main">
        <div className="panel panel-gold">
          <div className="panel-header" style={{ flexWrap: "wrap" }}>
            <div>
              <h3 className="panel-title">7-Day Delivery & Incident Velocity</h3>
              <small>Daily release throughput compared against logged incidents</small>
            </div>
            <div className="tabs">
              {[
                { key: "both", label: "Combined" },
                { key: "deployments", label: "Deployments" },
                { key: "issues", label: "Issues" },
              ].map((t) => (
                <button
                  key={t.key}
                  type="button"
                  className={`tab-btn ${chartMode === t.key ? "active" : ""}`}
                  onClick={() => setChartMode(t.key)}
                >
                  {t.label}
                </button>
              ))}
            </div>
          </div>

          <div style={{ display: "flex", gap: 18, marginBottom: 8, fontSize: 12 }}>
            {chartMode !== "issues" && (
              <span style={{ display: "inline-flex", alignItems: "center", gap: 6, color: "var(--gold-bright)" }}>
                <span style={{ width: 9, height: 9, borderRadius: "50%", background: "#d4af37" }} />
                Deployments
              </span>
            )}
            {chartMode !== "deployments" && (
              <span style={{ display: "inline-flex", alignItems: "center", gap: 6, color: "var(--navy-accent-bright)" }}>
                <span style={{ width: 9, height: 9, borderRadius: "50%", background: "#3b82f6" }} />
                Issues Logged
              </span>
            )}
          </div>

          <VelocityChart
            days={days}
            deploySeries={deploySeries}
            issueSeries={issueSeries}
            mode={chartMode}
          />
        </div>

        <div className="panel">
          <div className="panel-header">
            <h3 className="panel-title">Recent Operations Feed</h3>
            <small>{activity.length} events</small>
          </div>
          {activity.length === 0 ? (
            <div className="notif-empty">No operational events recorded yet.</div>
          ) : (
            <div className="activity-list">
              {activity.map((item) => (
                <div
                  key={item.id}
                  className="activity-row"
                  onClick={() => nav(item.path)}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") nav(item.path);
                  }}
                >
                  <span className="activity-dot" style={{ background: item.color }} />
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ fontSize: 13, fontWeight: 600, color: "var(--text)" }}>
                      {item.title}
                    </div>
                    <small style={{ display: "block", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                      {item.sub}
                    </small>
                  </div>
                  <small className="tabular" style={{ flexShrink: 0 }}>
                    {timeAgo(item.at)}
                  </small>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      <div className="dash-row-bottom">
        <div className="panel">
          <div className="panel-header" style={{ flexWrap: "wrap" }}>
            <div>
              <h3 className="panel-title">Release Pipeline Tracker</h3>
              <small>
                {latestDeploy
                  ? `${latestDeploy.project?.name || "Project"} · ${latestDeploy.version}`
                  : "No deployments recorded"}
              </small>
            </div>
            {projects.length > 0 && (
              <select
                className="toolbar-select"
                value={selectedProjectId}
                onChange={(e) => setSelectedProjectId(e.target.value)}
                aria-label="Filter pipeline by project"
              >
                <option value="">Latest Overall</option>
                {projects.map((p) => (
                  <option key={p._id} value={p._id}>
                    {p.name}
                  </option>
                ))}
              </select>
            )}
          </div>

          <div className="pipeline">
            {DEPLOY_STAGES.map((stage, idx) => {
              const Icon = STAGE_ICONS[idx];
              const done = deploySucceeded && idx <= currentStageIdx;
              const fail = latestDeploy?.status === "Failed" && idx === currentStageIdx;
              const active = deploySucceeded && idx === currentStageIdx + 1;
              const railFill =
                deploySucceeded && idx < currentStageIdx
                  ? "100%"
                  : deploySucceeded && idx === currentStageIdx
                    ? "50%"
                    : "0%";

              return (
                <Fragment key={stage}>
                  <div className="pstep">
                    <div
                      className={`pcircle ${
                        done ? "done" : fail ? "fail" : active ? "active" : ""
                      }`}
                    >
                      <Icon size={19} />
                    </div>
                    <span className="pstep-name">{stage}</span>
                    <span
                      className="pstep-state"
                      style={{
                        color: done
                          ? "#6ee7b7"
                          : fail
                            ? "#fca5a5"
                            : active
                              ? "var(--gold-bright)"
                              : "var(--muted)",
                      }}
                    >
                      {done ? "Verified" : fail ? "Failed" : active ? "Ready Next" : "Pending"}
                    </span>
                  </div>
                  {idx < DEPLOY_STAGES.length - 1 && (
                    <div className="pline">
                      <i style={{ width: railFill }} />
                    </div>
                  )}
                </Fragment>
              );
            })}
          </div>
        </div>

        <div className="panel">
          <div className="panel-header">
            <h3 className="panel-title">Infrastructure Health</h3>
            <button
              type="button"
              className="btn-secondary btn-sm"
              onClick={() => nav("/services")}
            >
              Inspect
            </button>
          </div>
          <ServiceDonut
            healthy={healthyCount}
            warning={warnCount}
            down={downCount}
            total={services.length}
          />
        </div>

        <div className="panel">
          <div className="panel-header">
            <h3 className="panel-title">Executive Shortcuts</h3>
          </div>
          <div className="qa-grid">
            <button type="button" className="qa-btn" onClick={() => nav("/projects")}>
              <FolderIcon size={20} style={{ color: "var(--gold-bright)" }} />
              <span>Projects</span>
            </button>
            <button type="button" className="qa-btn" onClick={() => nav("/deployments")}>
              <RocketIcon size={20} style={{ color: "var(--navy-accent-bright)" }} />
              <span>Deploy Build</span>
            </button>
            <button type="button" className="qa-btn" onClick={() => nav("/issues")}>
              <BugIcon size={20} style={{ color: "var(--amber)" }} />
              <span>Triage Issues</span>
            </button>
            <button type="button" className="qa-btn" onClick={() => nav("/services")}>
              <ActivityIcon size={20} style={{ color: "var(--green)" }} />
              <span>Service SLA</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
