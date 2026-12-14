import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import axios from "axios";

const API = "http://localhost:5000/api/services";

export default function Services() {
  const [searchParams, setSearchParams] = useSearchParams();
  const focusId = searchParams.get("focus");
  const [list, setList] = useState([]);
  const [name, setName] = useState("");
  const [status, setStatus] = useState("Healthy");
  const [error, setError] = useState("");

  const load = () =>
    axios.get(API).then((r) => setList(r.data)).catch(() => setError("Could not load services"));

  const remove = async (id) => {
    try {
      await axios.delete(`${API}/${id}`);
      setError("");
      load();
    } catch (e) {
      setError(e.response?.data?.message || "Delete failed");
    }
  };

  useEffect(() => {
    load();
  }, []);

  const add = async () => {
    if (!name.trim()) {
      setError("Service name is required");
      return;
    }

    try {
      await axios.post(API, { name, status });
      setName("");
      setError("");
      load();
    } catch (e) {
      setError(e.response?.data?.message || e.message);
    }
  };

  const shown = focusId ? list.filter((s) => s._id === focusId) : list;

  return (
    <div>
      <div className="head">
        <h2>💚 Services <small style={{ color: "#64748b" }}>({list.length})</small></h2>
        {focusId && (
          <button type="button" onClick={() => setSearchParams({})}>
            Show all services
          </button>
        )}
      </div>
      <div className="formcard">
        <input value={name} onChange={(e) => setName(e.target.value)} placeholder="Service name" />
        <select value={status} onChange={(e) => setStatus(e.target.value)}>
          <option>Healthy</option><option>Down</option>
        </select>
        <button onClick={add}>＋ Add Service</button>
        {error && <p style={{ color: "tomato" }}>{error}</p>}
      </div>
      {shown.length === 0 ? (
        <div className="empty"><span>💚</span>No services yet.</div>
      ) : (
        <div className="cardgrid">
          {shown.map((s) => (
            <div className="item" key={s._id} style={{ borderTop: `4px solid ${s.status === "Healthy" ? "#22c55e" : "#ef4444"}` }}>
              <h4>⚙️ {s.name}</h4>
              <span className={`badge ${s.status === "Healthy" ? "green" : "red"}`}>
                {s.status === "Healthy" ? "● Healthy" : "● Down"}
              </span>
              <div className="actions"><button className="red-btn" onClick={() => remove(s._id)}>Delete</button></div>


            </div>
          ))}
        </div>
      )}
    </div>
  );
}