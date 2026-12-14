import { Fragment, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";

const API = "http://localhost:5000/api";
const get = (p) => axios.get(`${API}/${p}`).then((r) => r.data).catch(() => []);
const STAGES = ["Development", "Testing", "Staging", "Production"];
const EMOJI = ["💻", "🧪", "🗄️", "🚀"];
const DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

const ago = (t) => {
  if (!t) return "";
  const m = Math.floor((Date.now() - new Date(t)) / 60000);
  if (m < 1) return "just now";
  if (m < 60) return `${m}m ago`;
  if (m < 1440) return `${Math.floor(m / 60)}h ago`;
  return `${Math.floor(m / 1440)}d ago`;
};
const dayIdx = (t) => (new Date(t).getDay() + 6) % 7;
const week = (arr, f) =>
  DAYS.map((_, k) => arr.filter((x) => (x[f] || x.createdAt) && dayIdx(x[f] || x.createdAt) === k).length);

function Spark({ data, color, id }) {
  const max = Math.max(1, ...data);
  const pts = data.map((n, k) => `${k * 14},${34 - (n / max) * 30}`).join(" ");
  return (
    <svg viewBox="0 0 84 36" width="90" height="40">
      <defs>
        <linearGradient id={id} x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stopColor={color} stopOpacity="0.35" />
          <stop offset="1" stopColor={color} stopOpacity="0" />
        </linearGradient>
      </defs>
      <polygon points={`0,36 ${pts} 84,36`} fill={`url(#${id})`} />
      <polyline points={pts} fill="none" stroke={color} strokeWidth="2" />
    </svg>
  );
}

function LineChart({ dep, iss }) {
  const a = week(dep, "deployedAt");
  const b = week(iss, "createdAt");
  const max = Math.max(4, ...a, ...b);
  const xy = (v) => v.map((n, k) => `${50 + k * 85},${170 - (n / max) * 150}`).join(" ");
  return (
    <svg viewBox="0 0 620 210" style={{ width: "100%" }}>
      <defs>
        <linearGradient id="ga" x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stopColor="#2563eb" stopOpacity="0.35" />
          <stop offset="1" stopColor="#2563eb" stopOpacity="0" />
        </linearGradient>
        <linearGradient id="gb" x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stopColor="#9333ea" stopOpacity="0.3" />
          <stop offset="1" stopColor="#9333ea" stopOpacity="0" />
        </linearGradient>
      </defs>
      {[0, 1, 2, 3, 4].map((g) => (
        <line key={g} x1="50" x2="560" y1={20 + g * 37.5} y2={20 + g * 37.5} stroke="#e5e9f2" />
      ))}
      <polygon points={`50,170 ${xy(a)} 560,170`} fill="url(#ga)" />
      <polygon points={`50,170 ${xy(b)} 560,170`} fill="url(#gb)" />
      <polyline points={xy(a)} fill="none" stroke="#2563eb" strokeWidth="3" />
      <polyline points={xy(b)} fill="none" stroke="#9333ea" strokeWidth="3" />
      {a.map((n, k) => <circle key={"a" + k} cx={50 + k * 85} cy={170 - (n / max) * 150} r="4" fill="#2563eb" />)}
      {b.map((n, k) => <circle key={"b" + k} cx={50 + k * 85} cy={170 - (n / max) * 150} r="4" fill="#9333ea" />)}
      {DAYS.map((d, k) => <text key={d} x={50 + k * 85} y="198" fontSize="12" fill="#64748b" textAnchor="middle">{d}</text>)}
    </svg>
  );
}

export default function Dashboard() {
  const nav = useNavigate();
  const user = JSON.parse(localStorage.getItem("user") || "{}");
  const [d, setD] = useState({ p: [], i: [], dep: [], s: [] });

  useEffect(() => {
    Promise.all([get("projects"), get("issues"), get("deployments"), get("services")]).then(
      ([p, i, dep, s]) => setD({ p, i, dep, s })
    );
  }, []);

  const openIssues = d.i.filter((i) => i.status !== "Resolved");
  const okDeps = d.dep.filter((x) => x.status === "Success");
  const healthy = d.s.filter((x) => x.status === "Healthy");
  const down = d.s.filter((x) => x.status === "Down").length;
  const warn = d.s.length - healthy.length - down;
  const pct = d.s.length ? Math.round((healthy.length / d.s.length) * 100) : 0;
  const hp = d.s.length ? (healthy.length / d.s.length) * 100 : 0;
  const wp = d.s.length ? hp + (warn / d.s.length) * 100 : 0;
  const donut = d.s.length
    ? `conic-gradient(#22c55e 0 ${hp}%, #f59e0b ${hp}% ${wp}%, #ef4444 ${wp}% 100%)`
    : "#e5e9f2";

  const latest = d.dep[d.dep.length - 1];
  const cur = latest ? STAGES.indexOf(latest.stage) : -1;
  const ok = latest?.status === "Success";

  const activity = [
    ...d.dep.map((x) => ({ t: `Deployment ${x.status === "Success" ? "successful" : "failed"}`, sub: `${x.project?.name || ""} ${x.version} to ${x.stage}`, at: x.deployedAt || x.createdAt, c: x.status === "Success" ? "#22c55e" : "#ef4444" })),
    ...d.i.map((x) => ({ t: "Issue created", sub: x.title, at: x.createdAt, c: "#ef4444" })),
  ].sort((a, b) => new Date(b.at) - new Date(a.at)).slice(0, 5);

  const stats = [
    ["Total Projects", d.p.length, "📁", "#dbeafe", "#2563eb", week(d.p, "createdAt")],
    ["Open Issues", openIssues.length, "❗", "#fee2e2", "#ef4444", week(openIssues, "createdAt")],
    ["Healthy Services", healthy.length, "✅", "#dcfce7", "#22c55e", week(healthy, "createdAt")],
    ["Successful Deployments", okDeps.length, "🚀", "#e0e7ff", "#7c3aed", week(okDeps, "deployedAt")],
  ];

  return (
    <div>
      <h2 className="hello">Good morning, {user.name || "there"}! 👋</h2>
      <p className="sub">Here's what's happening with your projects today.</p>

      <div className="stats">
        {stats.map(([label, val, icon, bg, color, data], k) => (
          <div className="stat" key={label}>
            <div className="ico" style={{ background: bg }}>{icon}</div>
            <div><small>{label}</small><b>{val}</b></div>
            <Spark data={data} color={color} id={`sp${k}`} />
          </div>
        ))}
      </div>

      <div className="row3">
        <div className="panel">
          <h3>Project Overview</h3>
          <small style={{ color: "#2563eb" }}>● Deployments </small>
          <small style={{ color: "#9333ea" }}>● Issues</small>
          <LineChart dep={d.dep} iss={d.i} />
        </div>
        <div className="panel">
          <h3>Recent Activity</h3>
          {activity.length === 0 && <small>No activity yet</small>}
          {activity.map((a, k) => (
            <div className="act" key={k}>
              <div className="dot" style={{ background: a.c }} />
              <div style={{ flex: 1 }}>{a.t}<small>{a.sub}</small></div>
              <small>{ago(a.at)}</small>
            </div>
          ))}
        </div>
      </div>

      <div className="row3b">
        <div className="panel">
          <h3>Deployment Pipeline</h3>
          <div className="pipeline">
            {STAGES.map((s, k) => {
              const done = ok && k <= cur;
              const fail = latest?.status === "Failed" && k === cur;
              const active = ok && k === cur + 1;
              const fill = ok && k < cur ? "100%" : ok && k === cur ? "50%" : "0%";
              return (
                <Fragment key={s}>
                  <div className="pstep">
                    <div className={`pcircle ${done ? "done" : fail ? "fail" : active ? "active" : ""}`}>{EMOJI[k]}</div>
                    <b>{s}</b>
                    <div style={{ fontSize: 12, color: done ? "#15803d" : fail ? "#b91c1c" : active ? "#4f46e5" : "#64748b" }}>
                      {done ? "Completed" : fail ? "Failed" : active ? "In Progress" : "Pending"}
                    </div>
                  </div>
                  {k < 3 && <div className="pline"><i style={{ width: fill }} /></div>}
                </Fragment>
              );
            })}
          </div>
        </div>

        <div className="panel">
          <h3>Service Health</h3>
          <div style={{ display: "flex", alignItems: "center", gap: 20 }}>
            <div className="donut" style={{ background: donut }}>
              <div>{pct}%<small>Overall Health</small></div>
            </div>
            <div className="legend">
              <div><span style={{ color: "#22c55e" }}>● Healthy</span><b>{healthy.length}</b></div>
              <div><span style={{ color: "#f59e0b" }}>● Warning</span><b>{warn}</b></div>
              <div><span style={{ color: "#ef4444" }}>● Down</span><b>{down}</b></div>
            </div>
          </div>
        </div>

        <div className="panel">
          <h3>Quick Actions</h3>
          <div className="qa">
            <button onClick={() => nav("/projects")}>💻<br />New Project</button>
            <button onClick={() => nav("/deployments")}>🚀<br />Deploy Now</button>
            <button onClick={() => nav("/issues")}>🐞<br />View Issues</button>
            <button onClick={() => nav("/services")}>⚙️<br />Manage Services</button>
          </div>
        </div>
      </div>
    </div>
  );
}