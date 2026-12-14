import { useEffect, useRef, useState } from "react";
import { NavLink, Route, Routes, useLocation, useNavigate } from "react-router-dom";
import axios from "axios";
import "./App.css";
import Dashboard from "./Dashboard";
import Projects from "./project";
import Issues from "./Issues";
import Deployments from "./Deployment";
import Services from "./Service";
import SearchBar from "./SearchBar";
import PieChart from "./PieChart";
import Login from "./Login";

const API = "http://localhost:5000/api";

export default function App() {
  const [user, setUser] = useState(() => JSON.parse(localStorage.getItem("user") || "null"));
  const [issues, setIssues] = useState([]);
  const [services, setServices] = useState([]);
  const [notifOpen, setNotifOpen] = useState(false);
  const bellRef = useRef(null);
  const loc = useLocation();
  const nav = useNavigate();

  const loadNotifications = () => {
    if (!user?.email) return;
    axios.get(`${API}/issues`).then((r) => setIssues(r.data)).catch(() => {});
    axios.get(`${API}/services`).then((r) => setServices(r.data)).catch(() => {});
  };

  useEffect(() => {
    if (!user?.email) return;
    axios.get(`${API}/issues`).then((r) => setIssues(r.data)).catch(() => {});
    axios.get(`${API}/services`).then((r) => setServices(r.data)).catch(() => {});
    setNotifOpen(false);
  }, [loc.pathname, user?.email]);

  useEffect(() => {
    const onDocClick = (e) => {
      if (bellRef.current && !bellRef.current.contains(e.target)) {
        setNotifOpen(false);
      }
    };
    document.addEventListener("mousedown", onDocClick);
    return () => document.removeEventListener("mousedown", onDocClick);
  }, []);

  const logout = () => {
    localStorage.removeItem("user");
    setIssues([]);
    setServices([]);
    setNotifOpen(false);
    setUser(null);
  };

  if (!user) return <Login onLogin={setUser} />;

  const openIssues = issues.filter((i) => i.status !== "Resolved");
  const alertServices = services.filter((s) => s.status !== "Healthy");
  const open = openIssues.length;
  const totalAlerts = open + alertServices.length;
  const initial = user.name?.trim()?.[0]?.toUpperCase() || "U";

  return (
    <div className="layout" key={user.email}>
      <aside className="sidebar">
        <h1 className="logo">♾ DevFlow</h1>
        <nav className="menu">
          <NavLink to="/" end>🏠 Dashboard</NavLink>
          <NavLink to="/projects">📁 Projects</NavLink>
          <NavLink to="/issues">🐞 Issues {open > 0 && <span className="count">{open}</span>}</NavLink>
          <NavLink to="/deployments">🚀 Deployments</NavLink>
          <NavLink to="/services">💚 Services</NavLink>
          <NavLink to="/analytics">📊 Analytics</NavLink>
          <NavLink to="/settings">⚙️ Settings</NavLink>
        </nav>
        <div className="promo">
          <b>Build. Deploy. Monitor.</b>
          Your development workflow, simplified.
        </div>
        <div className="user">
          <div className="avatar">{initial}</div>
          <div>{user.name}<br /><small>{user.email}</small></div>
        </div>
      </aside>
      <div className="main">
        <header className="topbar">
          <SearchBar />
          <div className="wave-wrap">
            <svg className="wave" viewBox="0 0 400 80" preserveAspectRatio="none">
              <path d="M0 50 Q50 10 100 40 T200 40 T300 40 T400 30" fill="none" stroke="#a5b4fc" strokeWidth="3" />
              <path d="M0 65 Q50 25 100 55 T200 55 T300 55 T400 45" fill="none" stroke="#c4b5fd" strokeWidth="2" />
            </svg>
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
            <div ref={bellRef} style={{ position: "relative" }}>
              <button
                type="button"
                className="bell-btn"
                onClick={() => {
                  if (!notifOpen) loadNotifications();
                  setNotifOpen((v) => !v);
                }}
                aria-label="Notifications"
                title="Notifications"
              >
                🔔{totalAlerts > 0 && <b>{totalAlerts}</b>}
              </button>
              {notifOpen && (
                <div className="notif-menu">
                  <div className="notif-head">
                    <b>Notifications ({totalAlerts})</b>
                  </div>
                  {totalAlerts === 0 ? (
                    <div className="notif-empty">All systems healthy! No open alerts.</div>
                  ) : (
                    <div className="notif-list">
                      {openIssues.map((iss) => (
                        <div
                          key={iss._id}
                          className="notif-item"
                          onClick={() => {
                            setNotifOpen(false);
                            nav("/issues");
                          }}
                        >
                          <span>🐞 {iss.title}</span>
                          <small>{iss.priority} · {iss.status}{iss.project?.name ? ` · ${iss.project.name}` : ""}</small>
                        </div>
                      ))}
                      {alertServices.map((srv) => (
                        <div
                          key={srv._id}
                          className="notif-item"
                          onClick={() => {
                            setNotifOpen(false);
                            nav("/services");
                          }}
                        >
                          <span>⚙️ {srv.name}</span>
                          <small style={{ color: "#fda4af" }}>Service {srv.status}</small>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>
            <button onClick={logout} style={{ padding: "6px 14px" }}>Logout</button>
            <div className="avatar">{initial}</div>
          </div>
        </header>
        <main className="content">
          <Routes>
            <Route path="/" element={<Dashboard />} />
            <Route path="/projects" element={<Projects />} />
            <Route path="/issues" element={<Issues />} />
            <Route path="/deployments" element={<Deployments />} />
            <Route path="/services" element={<Services />} />
            <Route path="/analytics" element={<div><h2>Analytics</h2><PieChart issues={issues} /></div>} />
            <Route
              path="/settings"
              element={
                <div>
                  <h2>Settings</h2>
                  <div className="panel">
                    <p><b>Name:</b> {user.name}</p>
                    <p><b>Email:</b> {user.email}</p>
                    <button onClick={logout}>Sign out</button>
                  </div>
                </div>
              }
            />
          </Routes>
        </main>

        <nav className="bottomnav">
          <NavLink to="/" end><span>🏠</span>Home</NavLink>
          <NavLink to="/projects"><span>📁</span>Projects</NavLink>
          <NavLink to="/issues"><span>🐞</span>Issues</NavLink>
          <NavLink to="/deployments"><span>🚀</span>Deploy</NavLink>
          <NavLink to="/services"><span>💚</span>Services</NavLink>
        </nav>
      </div>
    </div>
  );
}
