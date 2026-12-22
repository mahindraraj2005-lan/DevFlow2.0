import { useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { useDevFlow } from "./context/useDevFlow";
import { extractErrorMessage } from "./api/client";
import {
  ISSUE_STATUS_BADGE,
  ISSUE_STATUS_OPTIONS,
  PRIORITY_BADGE,
  PRIORITY_OPTIONS,
  PRIORITY_RANK,
  timeAgo,
} from "./utils/format";
import {
  BugIcon,
  CheckCircleIcon,
  EditIcon,
  GridViewIcon,
  PlusIcon,
  TableViewIcon,
  TrashIcon,
} from "./components/Icons";
import Modal from "./components/Modal";
import ConfirmDialog from "./components/ConfirmDialog";

const EMPTY_FORM = {
  project: "",
  title: "",
  description: "",
  priority: "Medium",
  status: "Open",
};

export default function Issues() {
  const { projects, issues, createIssue, updateIssue, deleteIssue } = useDevFlow();
  const [searchParams, setSearchParams] = useSearchParams();
  const focusId = searchParams.get("focus");

  const [viewMode, setViewMode] = useState("grid");
  const [statusFilter, setStatusFilter] = useState("All");
  const [priorityFilter, setPriorityFilter] = useState("All");
  const [projectFilter, setProjectFilter] = useState("All");
  const [query, setQuery] = useState("");

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [formError, setFormError] = useState("");
  const [saving, setSaving] = useState(false);

  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return [...issues]
      .filter((i) => {
        if (focusId && i._id !== focusId) return false;
        if (statusFilter !== "All" && i.status !== statusFilter) return false;
        if (priorityFilter !== "All" && i.priority !== priorityFilter) return false;
        const pid = i.project?._id || i.project;
        if (projectFilter !== "All" && pid !== projectFilter) return false;
        if (
          q &&
          !i.title?.toLowerCase().includes(q) &&
          !i.description?.toLowerCase().includes(q) &&
          !i.project?.name?.toLowerCase().includes(q)
        ) {
          return false;
        }
        return true;
      })
      .sort((a, b) => {
        if (a.status === "Resolved" && b.status !== "Resolved") return 1;
        if (a.status !== "Resolved" && b.status === "Resolved") return -1;
        return (PRIORITY_RANK[b.priority] || 0) - (PRIORITY_RANK[a.priority] || 0);
      });
  }, [issues, focusId, statusFilter, priorityFilter, projectFilter, query]);

  const openCreate = () => {
    setEditing(null);
    setForm({ ...EMPTY_FORM, project: projects[0]?._id || "" });
    setFormError("");
    setModalOpen(true);
  };

  const openEdit = (iss) => {
    setEditing(iss);
    setForm({
      project: iss.project?._id || iss.project || "",
      title: iss.title || "",
      description: iss.description || "",
      priority: iss.priority || "Medium",
      status: iss.status || "Open",
    });
    setFormError("");
    setModalOpen(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    if (!form.title.trim() || !form.project) {
      setFormError("Issue title and target project are required.");
      return;
    }
    setSaving(true);
    setFormError("");
    try {
      if (editing) {
        await updateIssue(editing._id, form);
      } else {
        await createIssue(form);
      }
      setModalOpen(false);
    } catch (err) {
      setFormError(extractErrorMessage(err, "Unable to save issue"));
    } finally {
      setSaving(false);
    }
  };

  const quickStatus = async (iss, nextStatus) => {
    try {
      await updateIssue(iss._id, { status: nextStatus });
    } catch {
      // Handled by apiError/toast if needed
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await deleteIssue(deleteTarget._id);
      if (focusId === deleteTarget._id) setSearchParams({});
      setDeleteTarget(null);
    } finally {
      setDeleting(false);
    }
  };

  const openCount = issues.filter((i) => i.status === "Open").length;
  const inProgressCount = issues.filter((i) => i.status === "In Progress").length;
  const resolvedCount = issues.filter((i) => i.status === "Resolved").length;

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">
            <BugIcon size={24} style={{ color: "var(--gold-bright)" }} />
            Incident & Issue Tracker
            <span className="badge badge-gold tabular">{issues.length}</span>
          </h1>
          <p className="page-subtitle">
            {openCount} open · {inProgressCount} in progress · {resolvedCount} resolved
          </p>
        </div>

        <div className="page-actions">
          {focusId && (
            <button type="button" className="btn-secondary" onClick={() => setSearchParams({})}>
              Show All Issues
            </button>
          )}
          <div className="tabs">
            <button
              type="button"
              className={`tab-btn ${viewMode === "grid" ? "active" : ""}`}
              onClick={() => setViewMode("grid")}
              aria-label="Card view"
            >
              <GridViewIcon size={15} />
            </button>
            <button
              type="button"
              className={`tab-btn ${viewMode === "table" ? "active" : ""}`}
              onClick={() => setViewMode("table")}
              aria-label="Table view"
            >
              <TableViewIcon size={15} />
            </button>
          </div>
          <button
            type="button"
            className="btn-gold"
            onClick={openCreate}
            disabled={projects.length === 0}
            title={projects.length === 0 ? "Create a project first" : "Log a new issue"}
          >
            <PlusIcon size={16} />
            Log Issue
          </button>
        </div>
      </div>

      <div className="toolbar">
        <div className="toolbar-group">
          <div className="tabs">
            {["All", ...ISSUE_STATUS_OPTIONS].map((t) => (
              <button
                key={t}
                type="button"
                className={`tab-btn ${statusFilter === t ? "active" : ""}`}
                onClick={() => setStatusFilter(t)}
              >
                {t}
              </button>
            ))}
          </div>
        </div>

        <div className="toolbar-group">
          <input
            className="toolbar-input"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search title or project..."
          />
          <select
            className="toolbar-select"
            value={priorityFilter}
            onChange={(e) => setPriorityFilter(e.target.value)}
            aria-label="Filter by priority"
          >
            <option value="All">All Priorities</option>
            {PRIORITY_OPTIONS.map((p) => (
              <option key={p} value={p}>
                {p}
              </option>
            ))}
          </select>
          <select
            className="toolbar-select"
            value={projectFilter}
            onChange={(e) => setProjectFilter(e.target.value)}
            aria-label="Filter by project"
          >
            <option value="All">All Projects</option>
            {projects.map((p) => (
              <option key={p._id} value={p._id}>
                {p.name}
              </option>
            ))}
          </select>
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="empty-state">
          <div className="empty-icon">
            <CheckCircleIcon size={24} />
          </div>
          <h3 style={{ fontSize: 16 }}>
            {projects.length === 0
              ? "Create a project before logging issues"
              : "No issues match the current filters"}
          </h3>
          <p style={{ fontSize: 13, color: "var(--muted)" }}>
            {projects.length === 0
              ? "Issues are scoped to an active project in your portfolio."
              : "All filtered queues are clean."}
          </p>
        </div>
      ) : viewMode === "grid" ? (
        <div className="card-grid">
          {filtered.map((iss) => {
            const topColor =
              iss.status === "Resolved"
                ? "var(--green)"
                : iss.status === "In Progress"
                  ? "var(--amber)"
                  : "var(--red)";
            return (
              <div
                key={iss._id}
                className={`entity-card ${iss._id === focusId ? "focused" : ""}`}
                style={{ borderTopColor: topColor }}
              >
                <div className="entity-card-head">
                  <div>
                    <h4 className="entity-card-title">{iss.title}</h4>
                    <small>
                      {iss.project?.name || "Unassigned"} · {timeAgo(iss.createdAt)}
                    </small>
                  </div>
                  <span className={`badge ${PRIORITY_BADGE[iss.priority] || "badge-navy"}`}>
                    {iss.priority}
                  </span>
                </div>

                <p className="entity-card-desc">
                  {iss.description || "No technical details attached."}
                </p>

                <div className="entity-card-badges">
                  <span className={`badge ${ISSUE_STATUS_BADGE[iss.status] || "badge-red"}`}>
                    {iss.status}
                  </span>
                </div>

                <div className="entity-card-footer">
                  <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
                    {iss.status === "Open" && (
                      <button
                        type="button"
                        className="btn-navy btn-sm"
                        onClick={() => quickStatus(iss, "In Progress")}
                      >
                        Start
                      </button>
                    )}
                    {iss.status !== "Resolved" ? (
                      <button
                        type="button"
                        className="btn-success btn-sm"
                        onClick={() => quickStatus(iss, "Resolved")}
                      >
                        Resolve
                      </button>
                    ) : (
                      <button
                        type="button"
                        className="btn-secondary btn-sm"
                        onClick={() => quickStatus(iss, "Open")}
                      >
                        Reopen
                      </button>
                    )}
                  </div>

                  <div style={{ display: "flex", gap: 6 }}>
                    <button
                      type="button"
                      className="btn-secondary btn-sm"
                      onClick={() => openEdit(iss)}
                      aria-label="Edit issue"
                    >
                      <EditIcon size={13} />
                    </button>
                    <button
                      type="button"
                      className="btn-danger btn-sm"
                      onClick={() => setDeleteTarget(iss)}
                      aria-label="Delete issue"
                    >
                      <TrashIcon size={13} />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>Issue Title</th>
                <th>Project</th>
                <th>Priority</th>
                <th>Status</th>
                <th>Logged</th>
                <th style={{ textAlign: "right" }}>Workflow Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((iss) => (
                <tr key={iss._id} className={iss._id === focusId ? "focused" : ""}>
                  <td>
                    <div style={{ fontWeight: 700, color: "var(--text)" }}>{iss.title}</div>
                    <small>{iss.description || "—"}</small>
                  </td>
                  <td>{iss.project?.name || "Unassigned"}</td>
                  <td>
                    <span className={`badge ${PRIORITY_BADGE[iss.priority] || "badge-navy"}`}>
                      {iss.priority}
                    </span>
                  </td>
                  <td>
                    <span className={`badge ${ISSUE_STATUS_BADGE[iss.status] || "badge-red"}`}>
                      {iss.status}
                    </span>
                  </td>
                  <td className="tabular">{timeAgo(iss.createdAt)}</td>
                  <td style={{ textAlign: "right" }}>
                    <div style={{ display: "inline-flex", gap: 6 }}>
                      {iss.status !== "Resolved" ? (
                        <button
                          type="button"
                          className="btn-success btn-sm"
                          onClick={() => quickStatus(iss, "Resolved")}
                        >
                          Resolve
                        </button>
                      ) : (
                        <button
                          type="button"
                          className="btn-secondary btn-sm"
                          onClick={() => quickStatus(iss, "Open")}
                        >
                          Reopen
                        </button>
                      )}
                      <button
                        type="button"
                        className="btn-secondary btn-sm"
                        onClick={() => openEdit(iss)}
                      >
                        Edit
                      </button>
                      <button
                        type="button"
                        className="btn-danger btn-sm"
                        onClick={() => setDeleteTarget(iss)}
                      >
                        Delete
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? "Update Incident Record" : "Log New Engineering Issue"}
        subtitle="Assign severity, project ownership, and workflow state"
      >
        <form onSubmit={handleSave}>
          <div className="form-grid">
            <div className="form-field full">
              <label htmlFor="iss-project">Target Project</label>
              <select
                id="iss-project"
                value={form.project}
                onChange={(e) => setForm((f) => ({ ...f, project: e.target.value }))}
              >
                <option value="">Select project...</option>
                {projects.map((p) => (
                  <option key={p._id} value={p._id}>
                    {p.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="form-field full">
              <label htmlFor="iss-title">Issue Title</label>
              <input
                id="iss-title"
                value={form.title}
                onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))}
                placeholder="e.g. OAuth token refresh race condition"
              />
            </div>

            <div className="form-field full">
              <label htmlFor="iss-desc">Impact & Reproduction Notes</label>
              <textarea
                id="iss-desc"
                rows={3}
                value={form.description}
                onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
                placeholder="Describe affected services, logs, or remediation steps..."
              />
            </div>

            <div className="form-field">
              <label htmlFor="iss-prio">Severity Priority</label>
              <select
                id="iss-prio"
                value={form.priority}
                onChange={(e) => setForm((f) => ({ ...f, priority: e.target.value }))}
              >
                {PRIORITY_OPTIONS.map((p) => (
                  <option key={p} value={p}>
                    {p}
                  </option>
                ))}
              </select>
            </div>

            <div className="form-field">
              <label htmlFor="iss-status">Workflow Status</label>
              <select
                id="iss-status"
                value={form.status}
                onChange={(e) => setForm((f) => ({ ...f, status: e.target.value }))}
              >
                {ISSUE_STATUS_OPTIONS.map((s) => (
                  <option key={s} value={s}>
                    {s}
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
              {saving ? "Saving..." : editing ? "Save Changes" : "Log Issue"}
            </button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete Issue"
        message={
          deleteTarget
            ? `Permanently delete issue "${deleteTarget.title}"? This action cannot be undone.`
            : ""
        }
        confirmLabel="Delete Issue"
        busy={deleting}
        onConfirm={handleConfirmDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
