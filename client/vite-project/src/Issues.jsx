import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import axios from "axios";

const API = "http://localhost:5000/api";
const color = { Critical: "red", High: "orange", Medium: "blue", Low: "green" };

export default function Issues() {
  const [searchParams, setSearchParams] = useSearchParams();
  const focusId = searchParams.get("focus");
  const [projects, setProjects] = useState([]);
  const [issues, setIssues] = useState([]);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [priority, setPriority] = useState("Medium");
  const [project, setProject] = useState("");
  const [filter, setFilter] = useState("All");
  const [error, setError] = useState("");

  const load = async () => {
    const p = await axios.get(`${API}/projects`).then((r) => r.data).catch(() => []);
    const i = await axios.get(`${API}/issues`).then((r) => r.data).catch(() => []);
    setProjects(p);
    setIssues(i);
  };

  useEffect(() => {
    load();
  }, []);

  const add = async () => {
    if (!title.trim() || !project) {
      setError("Title and project are required");
      return;
    }
    try {
      await axios.post(`${API}/issues`, { title, description, priority, project });
      setTitle("");
      setDescription("");
      setError("");
      load();
    } catch (e) {
      setError(e.response?.data?.message || e.message);
    }
  };

  const resolve = async (id) => {
    await axios.put(`${API}/issues/${id}`, { status: "Resolved" }).catch(() => setError("Resolve failed"));
    load();
  };

  const remove = async (id) => {
    await axios.delete(`${API}/issues/${id}`).catch(() => setError("Delete failed"));
    load();
  };

  const shown = issues.filter((i) => {
    if (focusId && i._id !== focusId) return false;
    return filter === "All" ? true : filter === "Resolved" ? i.status === "Resolved" : i.status !== "Resolved";
  });

  return (
    <div>
      <div className="head">
        <h2>🐞 Issues <small style={{ color: "#64748b" }}>({issues.length})</small></h2>
        {focusId && (
          <button type="button" onClick={() => setSearchParams({})}>
            Show all issues
          </button>
        )}
      </div>
      <div className="formcard">
        <select value={project} onChange={(e) => setProject(e.target.value)}>
          <option value="">Select project</option>
          {projects.map((p) => <option key={p._id} value={p._id}>{p.name}</option>)}
        </select>
        <input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Issue title" />
        <input value={description} onChange={(e) => setDescription(e.target.value)} placeholder="Description" />
        <select value={priority} onChange={(e) => setPriority(e.target.value)}>
          <option>Low</option><option>Medium</option><option>High</option><option>Critical</option>
        </select>
        <button onClick={add}>＋ Add Issue</button>
        {error && <p style={{ color: "tomato" }}>{error}</p>}
      </div>
      <div className="tabs">
        {["All", "Open", "Resolved"].map((t) => (
          <button key={t} className={filter === t ? "on" : ""} onClick={() => setFilter(t)}>{t}</button>
        ))}
      </div>
      {shown.length === 0 ? (
        <div className="empty"><span>🎉</span>No issues here.</div>
      ) : (
        <div className="cardgrid">
          {shown.map((i) => (
            <div className="item" key={i._id} style={{ borderTop: `4px solid ${i.status === "Resolved" ? "#22c55e" : "#ef4444"}` }}>
              <h4>{i.title}</h4>
              <span className={`badge ${color[i.priority]}`}>{i.priority}</span>{" "}
              <span className={`badge ${i.status === "Resolved" ? "green" : "red"}`}>{i.status}</span>
              <p><small>📁 {i.project?.name || "Unassigned"}</small></p>
              {i.description && <p><small>{i.description}</small></p>}
              <div className="actions">
                {i.status !== "Resolved" && <button className="green-btn" onClick={() => resolve(i._id)}>Resolve</button>}
                <button className="red-btn" onClick={() => remove(i._id)}>Delete</button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}