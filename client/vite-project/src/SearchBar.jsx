import { useEffect, useRef, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import axios from "axios";

const API = "http://localhost:5000/api";
const PRIORITY_COLOR = { Critical: "red", High: "orange", Medium: "blue", Low: "green" };

const boxStyle = {
  position: "absolute",
  top: 46,
  left: 0,
  right: 0,
  background: "var(--panel-2)",
  color: "var(--text)",
  border: "1px solid var(--line)",
  borderRadius: 12,
  boxShadow: "0 12px 28px rgba(0,0,0,0.45)",
  padding: 8,
  zIndex: 50,
  maxHeight: 360,
  overflowY: "auto",
};

const rowStyle = {
  padding: "9px 12px",
  borderRadius: 8,
  cursor: "pointer",
  display: "flex",
  flexDirection: "column",
  gap: 4,
  fontSize: 14,
};

function rankMatch(name, query) {
  const n = (name || "").toLowerCase();
  if (n === query) return 0;
  if (n.startsWith(query)) return 1;
  return 2;
}

export default function SearchBar() {
  const [q, setQ] = useState("");
  const [open, setOpen] = useState(false);
  const [data, setData] = useState({ p: [], i: [], d: [], s: [] });
  const wrapRef = useRef(null);
  const loc = useLocation();
  const nav = useNavigate();

  const loadAll = async () => {
    const [p, i, d, s] = await Promise.all([
      axios.get(`${API}/projects`).then((r) => r.data).catch(() => []),
      axios.get(`${API}/issues`).then((r) => r.data).catch(() => []),
      axios.get(`${API}/deployments`).then((r) => r.data).catch(() => []),
      axios.get(`${API}/services`).then((r) => r.data).catch(() => []),
    ]);
    setData({ p, i, d, s });
  };

  useEffect(() => {
    loadAll();
  }, [loc.pathname]);

  useEffect(() => {
    const onDocClick = (e) => {
      if (wrapRef.current && !wrapRef.current.contains(e.target)) {
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", onDocClick);
    return () => document.removeEventListener("mousedown", onDocClick);
  }, []);

  const text = q.trim().toLowerCase();
  const matches = text
    ? [
        ...data.p
          .filter(
            (x) =>
              x.name?.toLowerCase().includes(text) ||
              x.description?.toLowerCase().includes(text) ||
              x.priority?.toLowerCase().includes(text)
          )
          .sort((a, b) => rankMatch(a.name, text) - rankMatch(b.name, text))
          .slice(0, 6)
          .map((x) => ({
            key: `p-${x._id}`,
            icon: "📁",
            label: (x.name || "").toUpperCase(),
            priority: x.priority || "Medium",
            status: x.status,
            description: x.description,
            tag: "Project",
            path: `/projects?focus=${encodeURIComponent(x._id)}`,
          })),
        ...data.i
          .filter(
            (x) =>
              x.title?.toLowerCase().includes(text) ||
              x.description?.toLowerCase().includes(text) ||
              x.priority?.toLowerCase().includes(text)
          )
          .slice(0, 4)
          .map((x) => ({
            key: `i-${x._id}`,
            icon: "🐞",
            label: x.title,
            priority: x.priority,
            status: x.status,
            description: x.description,
            tag: "Issue",
            path: `/issues?focus=${encodeURIComponent(x._id)}`,
          })),
        ...data.d
          .filter(
            (x) =>
              x.version?.toLowerCase().includes(text) ||
              x.stage?.toLowerCase().includes(text)
          )
          .slice(0, 3)
          .map((x) => ({
            key: `d-${x._id}`,
            icon: "🚀",
            label: `${x.version} (${x.stage})`,
            status: x.status,
            tag: "Deploy",
            path: `/deployments?focus=${encodeURIComponent(x._id)}`,
          })),
        ...data.s
          .filter((x) => x.name?.toLowerCase().includes(text))
          .slice(0, 3)
          .map((x) => ({
            key: `s-${x._id}`,
            icon: "⚙️",
            label: x.name,
            status: x.status,
            tag: "Service",
            path: `/services?focus=${encodeURIComponent(x._id)}`,
          })),
      ]
    : [];

  const go = (path) => {
    setQ("");
    setOpen(false);
    nav(path);
  };

  const onKeyDown = (e) => {
    if (e.key === "Escape") {
      setOpen(false);
    } else if (e.key === "Enter" && matches.length > 0) {
      e.preventDefault();
      go(matches[0].path);
    }
  };

  return (
    <div ref={wrapRef} style={{ position: "relative", width: 400, maxWidth: "55%" }}>
      <input
        className="search"
        style={{ width: "100%", paddingRight: q ? 32 : 14 }}
        value={q}
        onFocus={() => {
          setOpen(true);
          loadAll();
        }}
        onChange={(e) => {
          setQ(e.target.value);
          setOpen(true);
        }}
        onKeyDown={onKeyDown}
        placeholder="Search projects, priority, issues..."
      />
      {q && (
        <button
          type="button"
          onClick={() => setQ("")}
          aria-label="Clear search"
          style={{
            position: "absolute",
            right: 8,
            top: "50%",
            transform: "translateY(-50%)",
            background: "transparent",
            color: "var(--muted)",
            padding: "2px 6px",
            fontSize: 13,
          }}
        >
          ✕
        </button>
      )}
      {open && text && (
        <div style={boxStyle}>
          {matches.map((m) => (
            <div
              key={m.key}
              role="button"
              tabIndex={0}
              className="search-row"
              style={rowStyle}
              onClick={() => go(m.path)}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  go(m.path);
                }
              }}
            >
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 8 }}>
                <span style={{ fontWeight: 600 }}>{m.icon} {m.label}</span>
                <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                  {m.priority && (
                    <span className={`badge ${PRIORITY_COLOR[m.priority] || "blue"}`}>
                      {m.priority}
                    </span>
                  )}
                  <small style={{ color: "var(--aqua)" }}>{m.tag}</small>
                </div>
              </div>
              {(m.description || m.status) && (
                <small style={{ color: "var(--muted)" }}>
                  {m.status ? `[${m.status}] ` : ""}
                  {m.description || "No description"}
                </small>
              )}
            </div>
          ))}
          {matches.length === 0 && (
            <div style={{ ...rowStyle, cursor: "default", color: "var(--muted)" }}>
              No results found
            </div>
          )}
        </div>
      )}
    </div>
  );
}
