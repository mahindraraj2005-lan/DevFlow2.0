import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import axios from "axios";

const API = "http://localhost:5000/api";
const EMOJI = { Development: "💻", Testing: "🧪", Staging: "🗄️", Production: "🚀" };

export default function Deployments() {
  const [searchParams, setSearchParams] = useSearchParams();
  const focusId = searchParams.get("focus");
  const [projects, setProjects] = useState([]);
  const [list, setList] = useState([]);
  const [project, setProject] = useState("");
  const [version, setVersion] = useState("");
  const [stage, setStage] = useState("Development");
  const [status, setStatus] = useState("Success");
  const [error, setError] = useState("");

  const load = async () => {
    const p = await axios.get(`${API}/projects`).then((r) => r.data).catch(() => []);
    const d = await axios.get(`${API}/deployments`).then((r) => r.data).catch(() => []);
    setProjects(p);
    setList(d);
  };

  useEffect(() => {
    load();
  }, []);

  const remove = async (id) => {
    try {
      await axios.delete(`${API}/deployments/${id}`);
      setError("");
      load();
    } catch (e) {
      setError(e.response?.data?.message || "Delete failed");
    }
  };

  const add = async () => {
    if (!project || !version.trim()) {
      setError("Project and version are required");
      return;
    }
    try {
      await axios.post(`${API}/deployments`, { project, version, stage, status });
      setVersion("");
      setError("");
      load();
    } catch (e) {
      setError(e.response?.data?.message || e.message);
    }
  };

  const shown = focusId ? list.filter((d) => d._id === focusId) : list;

  return (
    <div>
      <div className="head">
        <h2>🚀 Deployments <small style={{ color: "#64748b" }}>({list.length})</small></h2>
        {focusId && (
          <button type="button" onClick={() => setSearchParams({})}>
            Show all deployments
          </button>
        )}
      </div>
      <div className="formcard">
        <select value={project} onChange={(e) => setProject(e.target.value)}>
          <option value="">Select project</option>
          {projects.map((p) => <option key={p._id} value={p._id}>{p.name}</option>)}
        </select>
        <input value={version} onChange={(e) => setVersion(e.target.value)} placeholder="Version (v1.0)" />
        <select value={stage} onChange={(e) => setStage(e.target.value)}>
          <option>Development</option><option>Testing</option><option>Staging</option><option>Production</option>
        </select>
        <select value={status} onChange={(e) => setStatus(e.target.value)}>
          <option>Success</option><option>Failed</option>
        </select>
        <button onClick={add}>＋ Add Deployment</button>
        {error && <p style={{ color: "tomato" }}>{error}</p>}
      </div>
      {shown.length === 0 ? (
        <div className="empty"><span>🚀</span>{focusId ? "Selected deployment not found." : "No deployments yet."}</div>
      ) : (
        <div className="cardgrid">
          {shown.map((d) => (
            <div
              className="item"
              key={d._id}
              style={{
                borderTop: `4px solid ${d.status === "Success" ? "#22c55e" : "#ef4444"}`,
                ...(d._id === focusId ? { boxShadow: "0 0 0 2px var(--aqua), 0 10px 24px rgba(45,212,191,0.25)" } : {}),
              }}
            >
              <h4>{EMOJI[d.stage]} {d.version}</h4>
              <span className="badge blue">{d.stage}</span>{" "}
              <span className={`badge ${d.status === "Success" ? "green" : "red"}`}>{d.status}</span>
              <p><small>📁 {d.project?.name || "Unassigned"}</small></p>
              <div className="actions"><button className="red-btn" onClick={() => remove(d._id)}>Delete</button></div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
