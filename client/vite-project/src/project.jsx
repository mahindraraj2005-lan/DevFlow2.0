import { useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { useDevFlow } from "./context/useDevFlow";
import { extractErrorMessage } from "./api/client";
import {
  formatShortDate,
  PRIORITY_BADGE,
  PRIORITY_OPTIONS,
  PRIORITY_RANK,
  PROJECT_STATUS_BADGE,
  PROJECT_STATUS_OPTIONS,
} from "./utils/format";
import {
  EditIcon,
  ExternalLinkIcon,
  FolderIcon,
  GridViewIcon,
  PlusIcon,
  TableViewIcon,
  TrashIcon,
} from "./components/Icons";
import Modal from "./components/Modal";
import ConfirmDialog from "./components/ConfirmDialog";

const EMPTY_FORM = {
  name: "",
  description: "",
  repositoryUrl: "",
  priority: "Medium",
  status: "Active",
  progress: 0,
  createSeparate: false,
};

export default function Projects() {
  const { projects, issues, deployments, createOrUpdateProject, updateProject, deleteProject } =
    useDevFlow();
  const [searchParams, setSearchParams] = useSearchParams();
  const focusId = searchParams.get("focus");

  const [viewMode, setViewMode] = useState("grid");
  const [query, setQuery] = useState("");
  const [filterPriority, setFilterPriority] = useState("All");
  const [filterStatus, setFilterStatus] = useState("All");
  const [sortBy, setSortBy] = useState("newest");

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [formError, setFormError] = useState("");
  const [saving, setSaving] = useState(false);

  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const openIssueCountByProject = useMemo(() => {
    const map = {};
    for (const iss of issues) {
      if (iss.status === "Resolved") continue;
      const pid = iss.project?._id || iss.project;
      if (pid) map[pid] = (map[pid] || 0) + 1;
    }
    return map;
  }, [issues]);

  const latestDeployByProject = useMemo(() => {
    const map = {};
    for (const dep of deployments) {
      const pid = dep.project?._id || dep.project;
      if (!pid) continue;
      if (
        !map[pid] ||
        new Date(dep.deployedAt || dep.createdAt) >
          new Date(map[pid].deployedAt || map[pid].createdAt)
      ) {
        map[pid] = dep;
      }
    }
    return map;
  }, [deployments]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = projects.filter((p) => {
      if (focusId && p._id !== focusId) return false;
      if (filterPriority !== "All" && (p.priority || "Medium") !== filterPriority) return false;
      if (filterStatus !== "All" && p.status !== filterStatus) return false;
      if (
        q &&
        !p.name?.toLowerCase().includes(q) &&
        !p.description?.toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });

    return [...list].sort((a, b) => {
      if (sortBy === "name") return (a.name || "").localeCompare(b.name || "");
      if (sortBy === "priority") {
        return (PRIORITY_RANK[b.priority] || 0) - (PRIORITY_RANK[a.priority] || 0);
      }
      if (sortBy === "progress") return (b.progress || 0) - (a.progress || 0);
      return new Date(b.createdAt) - new Date(a.createdAt);
    });
  }, [projects, focusId, filterPriority, filterStatus, query, sortBy]);

  const openCreate = () => {
    setEditing(null);
    setForm(EMPTY_FORM);
    setFormError("");
    setModalOpen(true);
  };

  const openEdit = (proj) => {
    setEditing(proj);
    setForm({
      name: (proj.name || "").toUpperCase(),
      description: proj.description || "",
      repositoryUrl: proj.repositoryUrl || "",
      priority: proj.priority || "Medium",
      status: proj.status || "Active",
      progress: proj.progress ?? 0,
      createSeparate: false,
    });
    setFormError("");
    setModalOpen(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    if (!form.name.trim()) {
      setFormError("Project name is required.");
      return;
    }
    setSaving(true);
    setFormError("");
    try {
      const payload = {
        ...form,
        progress: Math.min(100, Math.max(0, Number(form.progress) || 0)),
      };
      if (editing) {
        await updateProject(editing._id, payload);
      } else {
        await createOrUpdateProject(payload);
      }
      setModalOpen(false);
    } catch (err) {
      setFormError(extractErrorMessage(err, "Unable to save project"));
    } finally {
      setSaving(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await deleteProject(deleteTarget._id);
      if (focusId === deleteTarget._id) setSearchParams({});
      setDeleteTarget(null);
    } catch {
      setDeleteTarget(null);
    } finally {
      setDeleting(false);
    }
  };

  const avgProgress = projects.length
    ? Math.round(projects.reduce((s, p) => s + (Number(p.progress) || 0), 0) / projects.length)
    : 0;

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">
            <FolderIcon size={24} style={{ color: "var(--gold-bright)" }} />
            Projects Portfolio
            <span className="badge badge-gold tabular">{projects.length}</span>
          </h1>
          <p className="page-subtitle">
            Average completion {avgProgress}% ·{" "}
            {projects.filter((p) => p.priority === "Critical").length} critical initiatives
          </p>
        </div>

        <div className="page-actions">
          {focusId && (
            <button type="button" className="btn-secondary" onClick={() => setSearchParams({})}>
              Show All Projects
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
          <button type="button" className="btn-gold" onClick={openCreate}>
            <PlusIcon size={16} />
            New Project
          </button>
        </div>
      </div>

      <div className="toolbar">
        <div className="toolbar-group">
          <input
            className="toolbar-input"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Filter by project name..."
          />
          <select
            className="toolbar-select"
            value={filterPriority}
            onChange={(e) => setFilterPriority(e.target.value)}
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
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
            aria-label="Filter by status"
          >
            <option value="All">All Statuses</option>
            {PROJECT_STATUS_OPTIONS.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
        </div>

        <div className="toolbar-group">
          <small>Sort:</small>
          <select
            className="toolbar-select"
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            aria-label="Sort projects"
          >
            <option value="newest">Newest First</option>
            <option value="priority">Highest Priority</option>
            <option value="progress">Completion %</option>
            <option value="name">Name (A-Z)</option>
          </select>
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="empty-state">
          <div className="empty-icon">
            <FolderIcon size={24} />
          </div>
          <h3 style={{ fontSize: 16 }}>
            {focusId ? "Selected project not found" : "No projects match your filters"}
          </h3>
          <p style={{ fontSize: 13, color: "var(--muted)" }}>
            Create a strategic initiative or adjust your active filter criteria.
          </p>
          <button type="button" className="btn-gold" onClick={openCreate}>
            <PlusIcon size={15} />
            Create Project
          </button>
        </div>
      ) : viewMode === "grid" ? (
        <div className="card-grid">
          {filtered.map((p) => {
            const prio = p.priority || "Medium";
            const openIss = openIssueCountByProject[p._id] || 0;
            const latestDep = latestDeployByProject[p._id];
            const pct = Math.min(100, Math.max(0, Number(p.progress) || 0));

            return (
              <div
                key={p._id}
                className={`entity-card ${p._id === focusId ? "focused" : ""}`}
              >
                <div className="entity-card-head">
                  <div>
                    <h4 className="entity-card-title">{(p.name || "").toUpperCase()}</h4>
                    <small>Created {formatShortDate(p.createdAt)}</small>
                  </div>
                  <span className={`badge ${PRIORITY_BADGE[prio] || "badge-navy"}`}>{prio}</span>
                </div>

                <p className="entity-card-desc">
                  {p.description || "No project brief provided yet."}
                </p>

                <div>
                  <div
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      fontSize: 12,
                      marginBottom: 6,
                    }}
                  >
                    <span style={{ color: "var(--muted)" }}>Completion Progress</span>
                    <strong className="tabular" style={{ color: "var(--gold-bright)" }}>
                      {pct}%
                    </strong>
                  </div>
                  <div className="progress-track">
                    <div className="progress-fill" style={{ width: `${pct}%` }} />
                  </div>
                </div>

                <div className="entity-card-badges">
                  <span className={`badge ${PROJECT_STATUS_BADGE[p.status] || "badge-navy"}`}>
                    {p.status}
                  </span>
                  {openIss > 0 && (
                    <span className="badge badge-red tabular">{openIss} open issues</span>
                  )}
                  {latestDep && (
                    <span className="badge badge-muted mono">
                      {latestDep.version} · {latestDep.stage}
                    </span>
                  )}
                </div>

                <div className="entity-card-footer">
                  {p.repositoryUrl ? (
                    <a
                      href={p.repositoryUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="btn-secondary btn-sm"
                      style={{ display: "inline-flex", alignItems: "center", gap: 5 }}
                    >
                      <ExternalLinkIcon size={13} />
                      Repo
                    </a>
                  ) : (
                    <small>No repo linked</small>
                  )}

                  <div style={{ display: "flex", gap: 6 }}>
                    <button
                      type="button"
                      className="btn-secondary btn-sm"
                      onClick={() => openEdit(p)}
                    >
                      <EditIcon size={13} />
                      Edit
                    </button>
                    <button
                      type="button"
                      className="btn-danger btn-sm"
                      onClick={() => setDeleteTarget(p)}
                      aria-label="Delete project"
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
                <th>Project</th>
                <th>Priority</th>
                <th>Status</th>
                <th>Progress</th>
                <th>Open Issues</th>
                <th>Latest Release</th>
                <th style={{ textAlign: "right" }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((p) => {
                const prio = p.priority || "Medium";
                const pct = Math.min(100, Math.max(0, Number(p.progress) || 0));
                const openIss = openIssueCountByProject[p._id] || 0;
                const latestDep = latestDeployByProject[p._id];
                return (
                  <tr key={p._id} className={p._id === focusId ? "focused" : ""}>
                    <td>
                      <div style={{ fontWeight: 700, color: "var(--text)" }}>
                        {(p.name || "").toUpperCase()}
                      </div>
                      <small>{p.description || "—"}</small>
                    </td>
                    <td>
                      <span className={`badge ${PRIORITY_BADGE[prio] || "badge-navy"}`}>{prio}</span>
                    </td>
                    <td>
                      <span className={`badge ${PROJECT_STATUS_BADGE[p.status] || "badge-navy"}`}>
                        {p.status}
                      </span>
                    </td>
                    <td style={{ minWidth: 130 }}>
                      <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                        <div className="progress-track" style={{ flex: 1 }}>
                          <div className="progress-fill" style={{ width: `${pct}%` }} />
                        </div>
                        <span className="tabular" style={{ fontSize: 12, fontWeight: 700 }}>
                          {pct}%
                        </span>
                      </div>
                    </td>
                    <td className="tabular">{openIss}</td>
                    <td>
                      {latestDep ? (
                        <span className="badge badge-muted mono">
                          {latestDep.version} ({latestDep.stage})
                        </span>
                      ) : (
                        <small>None</small>
                      )}
                    </td>
                    <td style={{ textAlign: "right" }}>
                      <div style={{ display: "inline-flex", gap: 6 }}>
                        <button
                          type="button"
                          className="btn-secondary btn-sm"
                          onClick={() => openEdit(p)}
                        >
                          Edit
                        </button>
                        <button
                          type="button"
                          className="btn-danger btn-sm"
                          onClick={() => setDeleteTarget(p)}
                        >
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? `Edit Project · ${editing.name}` : "Create or Update Project"}
        subtitle={
          editing
            ? "Update project governance details, priority, and progress"
            : "Submitting an existing name updates it unless New Copy is enabled"
        }
      >
        <form onSubmit={handleSave}>
          <div className="form-grid">
            <div className="form-field full">
              <label htmlFor="proj-name">Project Name (Auto Uppercase)</label>
              <input
                id="proj-name"
                value={form.name}
                onChange={(e) => setForm((f) => ({ ...f, name: e.target.value.toUpperCase() }))}
                placeholder="e.g. CORE PAYMENTS GATEWAY"
              />
            </div>

            <div className="form-field full">
              <label htmlFor="proj-desc">Executive Summary / Description</label>
              <textarea
                id="proj-desc"
                rows={2}
                value={form.description}
                onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
                placeholder="Scope, key deliverables, or engineering owner..."
              />
            </div>

            <div className="form-field full">
              <label htmlFor="proj-repo">Repository URL (Optional)</label>
              <input
                id="proj-repo"
                value={form.repositoryUrl}
                onChange={(e) => setForm((f) => ({ ...f, repositoryUrl: e.target.value }))}
                placeholder="https://github.com/org/repo"
              />
            </div>

            <div className="form-field">
              <label htmlFor="proj-prio">Priority</label>
              <select
                id="proj-prio"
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
              <label htmlFor="proj-status">Lifecycle Status</label>
              <select
                id="proj-status"
                value={form.status}
                onChange={(e) => setForm((f) => ({ ...f, status: e.target.value }))}
              >
                {PROJECT_STATUS_OPTIONS.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </div>

            <div className="form-field full">
              <div style={{ display: "flex", justifyContent: "space-between" }}>
                <label htmlFor="proj-prog">Progress</label>
                <span className="tabular" style={{ fontSize: 12.5, color: "var(--gold-bright)", fontWeight: 700 }}>
                  {form.progress}%
                </span>
              </div>
              <input
                id="proj-prog"
                type="range"
                min="0"
                max="100"
                value={form.progress}
                onChange={(e) => setForm((f) => ({ ...f, progress: Number(e.target.value) }))}
              />
            </div>

            {!editing && (
              <label
                className="form-field full"
                style={{ flexDirection: "row", alignItems: "center", gap: 8, cursor: "pointer" }}
              >
                <input
                  type="checkbox"
                  checked={form.createSeparate}
                  onChange={(e) =>
                    setForm((f) => ({ ...f, createSeparate: e.target.checked }))
                  }
                />
                <span>Create numbered copy if project name already exists</span>
              </label>
            )}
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
              {saving ? "Saving..." : editing ? "Save Changes" : "Create Project"}
            </button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete Project"
        message={
          deleteTarget
            ? `Delete "${deleteTarget.name}"? Any issues and deployments linked to this project will also be permanently removed.`
            : ""
        }
        confirmLabel="Delete Project"
        busy={deleting}
        onConfirm={handleConfirmDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
