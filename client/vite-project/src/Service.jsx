import { useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { useDevFlow } from "./context/useDevFlow";
import { extractErrorMessage } from "./api/client";
import {
  SERVICE_STATUS_BADGE,
  SERVICE_STATUS_OPTIONS,
  timeAgo,
} from "./utils/format";
import {
  ActivityIcon,
  EditIcon,
  ExternalLinkIcon,
  PlusIcon,
  RefreshIcon,
  ServerIcon,
  TrashIcon,
} from "./components/Icons";
import Modal from "./components/Modal";
import ConfirmDialog from "./components/ConfirmDialog";

const EMPTY_FORM = {
  name: "",
  endpointUrl: "",
  status: "Healthy",
};

export default function Services() {
  const { services, createService, updateService, checkService, deleteService } = useDevFlow();
  const [searchParams, setSearchParams] = useSearchParams();
  const focusId = searchParams.get("focus");

  const [statusFilter, setStatusFilter] = useState("All");
  const [query, setQuery] = useState("");
  const [checkingId, setCheckingId] = useState(null);
  const [checkingAll, setCheckingAll] = useState(false);

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [formError, setFormError] = useState("");
  const [saving, setSaving] = useState(false);

  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return services.filter((s) => {
      if (focusId && s._id !== focusId) return false;
      if (statusFilter !== "All" && s.status !== statusFilter) return false;
      if (
        q &&
        !s.name?.toLowerCase().includes(q) &&
        !s.endpointUrl?.toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });
  }, [services, focusId, statusFilter, query]);

  const healthyCount = services.filter((s) => s.status === "Healthy").length;
  const warnCount = services.filter((s) => s.status === "Warning").length;
  const downCount = services.filter((s) => s.status === "Down").length;
  const slaPct = services.length ? Math.round((healthyCount / services.length) * 100) : 100;
  const hasEndpoints = services.some((s) => Boolean(s.endpointUrl));

  const openCreate = () => {
    setEditing(null);
    setForm(EMPTY_FORM);
    setFormError("");
    setModalOpen(true);
  };

  const openEdit = (srv) => {
    setEditing(srv);
    setForm({
      name: srv.name || "",
      endpointUrl: srv.endpointUrl || "",
      status: srv.status || "Healthy",
    });
    setFormError("");
    setModalOpen(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    if (!form.name.trim()) {
      setFormError("Service name is required.");
      return;
    }
    setSaving(true);
    setFormError("");
    try {
      if (editing) {
        await updateService(editing._id, form);
      } else {
        await createService(form);
      }
      setModalOpen(false);
    } catch (err) {
      setFormError(extractErrorMessage(err, "Unable to save service"));
    } finally {
      setSaving(false);
    }
  };

  const setHealthStatus = async (srv, nextStatus) => {
    try {
      await updateService(srv._id, { status: nextStatus });
    } catch {
      // Handled via error context
    }
  };

  const handlePingCheck = async (srv) => {
    setCheckingId(srv._id);
    try {
      await checkService(srv._id);
    } catch {
      // Error surfaced via API banner/toast if unreachable
    } finally {
      setCheckingId(null);
    }
  };

  const handlePingAll = async () => {
    const targets = services.filter((s) => Boolean(s.endpointUrl));
    if (targets.length === 0) return;
    setCheckingAll(true);
    try {
      await Promise.allSettled(targets.map((s) => checkService(s._id)));
    } finally {
      setCheckingAll(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await deleteService(deleteTarget._id);
      if (focusId === deleteTarget._id) setSearchParams({});
      setDeleteTarget(null);
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">
            <ActivityIcon size={24} style={{ color: "var(--gold-bright)" }} />
            Service Health Monitor
            <span className="badge badge-gold tabular">{services.length}</span>
          </h1>
          <p className="page-subtitle">
            {slaPct}% overall availability · {healthyCount} healthy · {warnCount} warning ·{" "}
            {downCount} down
          </p>
        </div>

        <div className="page-actions">
          {focusId && (
            <button type="button" className="btn-secondary" onClick={() => setSearchParams({})}>
              Show All Services
            </button>
          )}
          {hasEndpoints && (
            <button
              type="button"
              className="btn-secondary"
              onClick={handlePingAll}
              disabled={checkingAll}
            >
              <RefreshIcon size={15} />
              {checkingAll ? "Pinging All..." : "Ping All URLs"}
            </button>
          )}
          <button type="button" className="btn-gold" onClick={openCreate}>
            <PlusIcon size={16} />
            Register Service
          </button>
        </div>
      </div>

      <div className="toolbar">
        <div className="toolbar-group">
          <div className="tabs">
            {["All", ...SERVICE_STATUS_OPTIONS].map((st) => (
              <button
                key={st}
                type="button"
                className={`tab-btn ${statusFilter === st ? "active" : ""}`}
                onClick={() => setStatusFilter(st)}
              >
                {st}
              </button>
            ))}
          </div>
        </div>

        <div className="toolbar-group">
          <input
            className="toolbar-input"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Filter services or URLs..."
          />
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="empty-state">
          <div className="empty-icon">
            <ServerIcon size={24} />
          </div>
          <h3 style={{ fontSize: 16 }}>No services registered</h3>
          <p style={{ fontSize: 13, color: "var(--muted)" }}>
            Add core microservices, APIs, or live endpoint URLs to monitor latency and health.
          </p>
          <button type="button" className="btn-gold" onClick={openCreate}>
            <PlusIcon size={15} />
            Register Service
          </button>
        </div>
      ) : (
        <div className="card-grid">
          {filtered.map((srv) => {
            const topColor =
              srv.status === "Healthy"
                ? "var(--green)"
                : srv.status === "Warning"
                  ? "var(--amber)"
                  : "var(--red)";
            const isChecking = checkingId === srv._id;

            return (
              <div
                key={srv._id}
                className={`entity-card ${srv._id === focusId ? "focused" : ""}`}
                style={{ borderTopColor: topColor }}
              >
                <div className="entity-card-head">
                  <div style={{ minWidth: 0 }}>
                    <h4
                      className="entity-card-title"
                      style={{ display: "flex", alignItems: "center", gap: 8 }}
                    >
                      <ServerIcon size={16} style={{ color: "var(--gold-bright)", flexShrink: 0 }} />
                      <span style={{ overflow: "hidden", textOverflow: "ellipsis" }}>
                        {srv.name}
                      </span>
                    </h4>
                    <small>Checked {timeAgo(srv.lastChecked || srv.createdAt)}</small>
                  </div>
                  <span className={`badge ${SERVICE_STATUS_BADGE[srv.status] || "badge-green"}`}>
                    {srv.status}
                  </span>
                </div>

                <div
                  style={{
                    padding: "8px 10px",
                    borderRadius: 9,
                    background: "rgba(15, 31, 68, 0.48)",
                    border: "1px solid var(--line-soft)",
                    fontSize: 12,
                    display: "grid",
                    gap: 4,
                  }}
                >
                  {srv.endpointUrl ? (
                    <a
                      href={srv.endpointUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="mono"
                      style={{
                        color: "var(--gold-bright)",
                        display: "inline-flex",
                        alignItems: "center",
                        gap: 5,
                        overflow: "hidden",
                        textOverflow: "ellipsis",
                        whiteSpace: "nowrap",
                      }}
                      title={srv.endpointUrl}
                    >
                      <ExternalLinkIcon size={12} style={{ flexShrink: 0 }} />
                      <span style={{ overflow: "hidden", textOverflow: "ellipsis" }}>
                        {srv.endpointUrl}
                      </span>
                    </a>
                  ) : (
                    <small>Manual mode (add URL to enable live HTTP ping)</small>
                  )}

                  {(srv.latencyMs !== null && srv.latencyMs !== undefined) ||
                  (srv.statusCode !== null && srv.statusCode !== undefined) ? (
                    <div
                      className="tabular"
                      style={{ display: "flex", gap: 12, color: "var(--text-2)" }}
                    >
                      {srv.latencyMs !== null && srv.latencyMs !== undefined && (
                        <span>
                          Latency: <strong>{srv.latencyMs} ms</strong>
                        </span>
                      )}
                      {srv.statusCode !== null && srv.statusCode !== undefined && (
                        <span>
                          HTTP: <strong className="mono">{srv.statusCode}</strong>
                        </span>
                      )}
                    </div>
                  ) : null}
                </div>

                <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
                  {SERVICE_STATUS_OPTIONS.map((st) => (
                    <button
                      key={st}
                      type="button"
                      className={`btn-sm ${srv.status === st ? "btn-gold" : "btn-secondary"}`}
                      onClick={() => setHealthStatus(srv, st)}
                    >
                      {st}
                    </button>
                  ))}
                </div>

                <div className="entity-card-footer">
                  <button
                    type="button"
                    className="btn-navy btn-sm"
                    onClick={() => handlePingCheck(srv)}
                    disabled={isChecking || checkingAll}
                  >
                    <RefreshIcon size={13} />
                    {isChecking
                      ? "Pinging..."
                      : srv.endpointUrl
                        ? "Live Ping"
                        : "Ping Check"}
                  </button>
                  <div style={{ display: "flex", gap: 6 }}>
                    <button
                      type="button"
                      className="btn-secondary btn-sm"
                      onClick={() => openEdit(srv)}
                      aria-label="Edit service"
                    >
                      <EditIcon size={13} />
                    </button>
                    <button
                      type="button"
                      className="btn-danger btn-sm"
                      onClick={() => setDeleteTarget(srv)}
                      aria-label="Delete service"
                    >
                      <TrashIcon size={13} />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? `Edit Service · ${editing.name}` : "Register Monitored Service"}
        subtitle="Add an optional HTTP/HTTPS endpoint URL for real latency and status checks"
      >
        <form onSubmit={handleSave}>
          <div className="form-grid">
            <div className="form-field full">
              <label htmlFor="srv-name">Service Identifier</label>
              <input
                id="srv-name"
                value={form.name}
                onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
                placeholder="e.g. Auth Gateway API"
              />
            </div>

            <div className="form-field full">
              <label htmlFor="srv-url">Health Endpoint URL (Optional)</label>
              <input
                id="srv-url"
                className="mono"
                value={form.endpointUrl}
                onChange={(e) => setForm((f) => ({ ...f, endpointUrl: e.target.value }))}
                placeholder="http://localhost:5000/api/health"
              />
            </div>

            <div className="form-field full">
              <label htmlFor="srv-status">Initial / Manual Operational State</label>
              <select
                id="srv-status"
                value={form.status}
                onChange={(e) => setForm((f) => ({ ...f, status: e.target.value }))}
              >
                {SERVICE_STATUS_OPTIONS.map((st) => (
                  <option key={st} value={st}>
                    {st}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {formError && (
            <div className="alert-banner" style={{ marginTop: 14, marginBottom: 0 }}>
              <span>{formError}</span>
            </div>
          )}

          <div className="modal-actions">
            <button type="button" className="btn-secondary" onClick={() => setModalOpen(false)}>
              Cancel
            </button>
            <button type="submit" className="btn-gold" disabled={saving}>
              {saving ? "Saving..." : editing ? "Save Changes" : "Register Service"}
            </button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Remove Monitored Service"
        message={
          deleteTarget
            ? `Remove "${deleteTarget.name}" from service monitoring?`
            : ""
        }
        confirmLabel="Remove Service"
        busy={deleting}
        onConfirm={handleConfirmDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
