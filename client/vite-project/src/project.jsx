import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import axios from "axios";

const API = "http://localhost:5000/api";
const PRIORITY_COLOR = { Critical: "red", High: "orange", Medium: "blue", Low: "green" };

export default function Projects() {
  const [searchParams, setSearchParams] = useSearchParams();
  const focusId = searchParams.get("focus");
  const [list, setList] = useState([]);
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [priority, setPriority] = useState("Medium");
  const [status, setStatus] = useState("Active");
  const [progress, setProgress] = useState(0);
  const [createSeparate, setCreateSeparate] = useState(false);
  const [notice, setNotice] = useState("");
  const [error, setError] = useState("");

  const load = async () => {
    try {
      const r = await axios.get(`${API}/projects`);
      setList(r.data);
    } catch {
      setError("Cannot reach server. Is the backend running?");
    }
  };

  useEffect(() => {
    load();
  }, []);

  const add = async () => {
    if (!name.trim()) {
      setError("Project name is required");
      return;
    }
    try {
      const res = await axios.post(`${API}/projects`, {
        name,
        description,
        priority,
        status,
        progress: Number(progress),
        createSeparate,
      });
      setName("");
      setDescription("");
      setPriority("Medium");
      setProgress(0);
      setCreateSeparate(false);
      setError("");
      setNotice(
        res.data?._updated
          ? `Updated existing project: ${res.data.name} (${res.data.priority})`
          : `Created project: ${res.data.name} (${res.data.priority})`
      );
      load();
    } catch (e) {
      setNotice("");
      setError(e.response?.data?.message || e.message);
    }
  };

  const remove = async (id) => {
    if (!window.confirm("Delete this project?")) return;
    try {
      await axios.delete(`${API}/projects/${id}`);
      setError("");
      setNotice("");
      load();
    } catch (e) {
      setError(e.response?.data?.message || "Delete failed");
    }
  };

  const shown = focusId ? list.filter((p) => p._id === focusId) : list;

  return (
    <div>
      <div className="head">
        <h2>Projects ({list.length})</h2>
        {focusId && (
          <button type="button" onClick={() => setSearchParams({})}>
            Show all projects
          </button>
        )}
      </div>
      <div className="formcard">
        <input
          value={name}
          onChange={(e) => setName(e.target.value.toUpperCase())}
          placeholder="PROJECT NAME (CAPS)"
        />
        <input
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="Description"
        />
        <select value={priority} onChange={(e) => setPriority(e.target.value)}>
          <option>Low</option>
          <option>Medium</option>
          <option>High</option>
          <option>Critical</option>
        </select>
        <select value={status} onChange={(e) => setStatus(e.target.value)}>
          <option>Active</option>
          <option>In Progress</option>
          <option>Completed</option>
          <option>On Hold</option>
        </select>
        <input
          type="number"
          min="0"
          max="100"
          value={progress}
          onChange={(e) => setProgress(Math.min(100, Math.max(0, Number(e.target.value) || 0)))}
          placeholder="Progress %"
          style={{ width: 120 }}
        />
        <label style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 13 }}>
          <input
            type="checkbox"
            checked={createSeparate}
            onChange={(e) => setCreateSeparate(e.target.checked)}
          />
          New copy if exists
        </label>
        <button onClick={add}>＋ Add / Update Project</button>
        {error && <p style={{ color: "tomato", width: "100%", margin: "4px 0 0" }}>{error}</p>}
        {notice && <p style={{ color: "var(--aqua)", width: "100%", margin: "4px 0 0" }}>{notice}</p>}
      </div>

      {shown.length === 0 ? (
        <p>{focusId ? "Selected project not found." : "No projects found."}</p>
      ) : (
        <div className="cardgrid">
          {shown.map((p) => {
            const prio = p.priority || "Medium";
            return (
              <div
                className="item"
                key={p._id}
                style={p._id === focusId ? { boxShadow: "0 0 0 2px var(--aqua), 0 10px 24px rgba(45,212,191,0.25)" } : undefined}
              >
                <h4>{(p.name || "").toUpperCase()}</h4>
                <p>{p.description || "No description"}</p>
                <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
                  <span className={`badge ${PRIORITY_COLOR[prio] || "blue"}`}>{prio}</span>
                  <span className="badge blue">{p.status}</span>
                  <span className="badge green">{p.progress ?? 0}%</span>
                </div>
                <div className="actions">
                  <button className="red-btn" onClick={() => remove(p._id)}>Delete</button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
