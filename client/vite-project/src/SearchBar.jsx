import { useEffect, useMemo, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useDevFlow } from "./context/useDevFlow";
import { PRIORITY_BADGE } from "./utils/format";
import {
  ActivityIcon,
  BugIcon,
  CloseIcon,
  FolderIcon,
  RocketIcon,
  SearchIcon,
} from "./components/Icons";

function rankMatch(name, query) {
  const n = (name || "").toLowerCase();
  if (n === query) return 0;
  if (n.startsWith(query)) return 1;
  return 2;
}

const TYPE_ICON = {
  Project: FolderIcon,
  Issue: BugIcon,
  Deployment: RocketIcon,
  Service: ActivityIcon,
};

export default function SearchBar() {
  const { projects, issues, deployments, services } = useDevFlow();
  const [q, setQ] = useState("");
  const [open, setOpen] = useState(false);
  const [activeIdx, setActiveIdx] = useState(0);
  const wrapRef = useRef(null);
  const inputRef = useRef(null);
  const nav = useNavigate();

  useEffect(() => {
    const onDocClick = (e) => {
      if (wrapRef.current && !wrapRef.current.contains(e.target)) {
        setOpen(false);
      }
    };
    const onGlobalKey = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        inputRef.current?.focus();
        setOpen(true);
      }
    };
    document.addEventListener("mousedown", onDocClick);
    window.addEventListener("keydown", onGlobalKey);
    return () => {
      document.removeEventListener("mousedown", onDocClick);
      window.removeEventListener("keydown", onGlobalKey);
    };
  }, []);

  const text = q.trim().toLowerCase();

  const matches = useMemo(() => {
    if (!text) return [];
    return [
      ...projects
        .filter(
          (x) =>
            x.name?.toLowerCase().includes(text) ||
            x.description?.toLowerCase().includes(text) ||
            x.priority?.toLowerCase().includes(text) ||
            x.status?.toLowerCase().includes(text)
        )
        .sort((a, b) => rankMatch(a.name, text) - rankMatch(b.name, text))
        .slice(0, 5)
        .map((x) => ({
          key: `p-${x._id}`,
          tag: "Project",
          label: (x.name || "").toUpperCase(),
          priority: x.priority || "Medium",
          status: x.status,
          description: x.description,
          path: `/projects?focus=${encodeURIComponent(x._id)}`,
        })),
      ...issues
        .filter(
          (x) =>
            x.title?.toLowerCase().includes(text) ||
            x.description?.toLowerCase().includes(text) ||
            x.priority?.toLowerCase().includes(text) ||
            x.status?.toLowerCase().includes(text)
        )
        .slice(0, 4)
        .map((x) => ({
          key: `i-${x._id}`,
          tag: "Issue",
          label: x.title,
          priority: x.priority,
          status: x.status,
          description: x.project?.name ? `${x.project.name} · ${x.description || ""}` : x.description,
          path: `/issues?focus=${encodeURIComponent(x._id)}`,
        })),
      ...deployments
        .filter(
          (x) =>
            x.version?.toLowerCase().includes(text) ||
            x.stage?.toLowerCase().includes(text) ||
            x.project?.name?.toLowerCase().includes(text)
        )
        .slice(0, 3)
        .map((x) => ({
          key: `d-${x._id}`,
          tag: "Deployment",
          label: `${x.version} · ${x.stage}`,
          status: x.status,
          description: x.project?.name || "Unassigned project",
          path: `/deployments?focus=${encodeURIComponent(x._id)}`,
        })),
      ...services
        .filter(
          (x) =>
            x.name?.toLowerCase().includes(text) || x.status?.toLowerCase().includes(text)
        )
        .slice(0, 3)
        .map((x) => ({
          key: `s-${x._id}`,
          tag: "Service",
          label: x.name,
          status: x.status,
          description: `Status: ${x.status}`,
          path: `/services?focus=${encodeURIComponent(x._id)}`,
        })),
    ];
  }, [text, projects, issues, deployments, services]);

  const safeIdx = activeIdx < matches.length ? activeIdx : 0;

  const go = (path) => {
    setQ("");
    setOpen(false);
    setActiveIdx(0);
    nav(path);
  };

  const onKeyDown = (e) => {
    if (e.key === "Escape") {
      setOpen(false);
      inputRef.current?.blur();
    } else if (e.key === "ArrowDown" && matches.length > 0) {
      e.preventDefault();
      setActiveIdx((prev) => (prev + 1) % matches.length);
    } else if (e.key === "ArrowUp" && matches.length > 0) {
      e.preventDefault();
      setActiveIdx((prev) => (prev - 1 + matches.length) % matches.length);
    } else if (e.key === "Enter" && matches.length > 0) {
      e.preventDefault();
      go(matches[safeIdx].path);
    }
  };

  return (
    <div ref={wrapRef} className="search-wrap">
      <div className="search-input-box">
        <span className="search-icon-left">
          <SearchIcon size={16} />
        </span>
        <input
          ref={inputRef}
          className="search-input"
          value={q}
          onFocus={() => setOpen(true)}
          onChange={(e) => {
            setQ(e.target.value);
            setActiveIdx(0);
            setOpen(true);
          }}
          onKeyDown={onKeyDown}
          placeholder="Search projects, issues, deployments, services..."
          aria-label="Global workspace search"
        />
        {q ? (
          <button
            type="button"
            className="search-clear"
            onClick={() => {
              setQ("");
              setActiveIdx(0);
              inputRef.current?.focus();
            }}
            aria-label="Clear search"
          >
            <CloseIcon size={14} />
          </button>
        ) : (
          <span className="search-kbd">Ctrl K</span>
        )}
      </div>

      {open && text && (
        <div className="search-dropdown" role="listbox">
          {matches.length === 0 ? (
            <div className="notif-empty">No matching records for &ldquo;{q.trim()}&rdquo;</div>
          ) : (
            matches.map((m, idx) => {
              const Icon = TYPE_ICON[m.tag] || FolderIcon;
              return (
                <button
                  key={m.key}
                  type="button"
                  role="option"
                  aria-selected={idx === safeIdx}
                  className={`search-row ${idx === safeIdx ? "active" : ""}`}
                  onMouseEnter={() => setActiveIdx(idx)}
                  onClick={() => go(m.path)}
                >
                  <div className="search-row-left">
                    <span className="search-row-title" style={{ display: "flex", alignItems: "center", gap: 7 }}>
                      <Icon size={14} style={{ color: "var(--gold-bright)", flexShrink: 0 }} />
                      {m.label}
                    </span>
                    {(m.description || m.status) && (
                      <span className="search-row-sub">
                        {m.status ? `[${m.status}] ` : ""}
                        {m.description || "No description"}
                      </span>
                    )}
                  </div>
                  <div className="search-row-right">
                    {m.priority && (
                      <span className={`badge ${PRIORITY_BADGE[m.priority] || "badge-navy"}`}>
                        {m.priority}
                      </span>
                    )}
                    <span className="badge badge-gold">{m.tag}</span>
                  </div>
                </button>
              );
            })
          )}
        </div>
      )}
    </div>
  );
}
