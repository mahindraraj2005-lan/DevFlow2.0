import { useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { useDevFlow } from "./context/useDevFlow";
import { extractErrorMessage } from "./api/client";
import { DEPLOY_STAGES, timeAgo } from "./utils/format";
import {
  ArrowRightIcon,
  EditIcon,
  PlusIcon,
  RocketIcon,
  TrashIcon,
} from "./components/Icons";
import Modal from "./components/Modal";
import ConfirmDialog from "./components/ConfirmDialog";

const EMPTY_FORM = {
  project: "",
  version: "",
  stage: "Development",
  status: "Success",
};

export default function Deployments() {
  const { projects, deployments, createDeployment, updateDeployment, deleteDeployment } =
    useDevFlow();
  const [searchParams, setSearchParams] = useSearchParams();
  const focusId = searchParams.get("focus");

  const [stageFilter, setStageFilter] = useState("All");
  const [statusFilter, setStatusFilter] = useState("All");
  const [projectFilter, setProjectFilter] = useState("All");

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [formError, setFormError] = useState("");
  const [saving, setSaving] = useState(false);

  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const filtered = useMemo(() => {
    return [...deployments]
      .filter((d) => {
        if (focusId && d._id !== focusId) return false;
        if (stageFilter !== "All" && d.stage !== stageFilter) return false;
        if (statusFilter !== "All" && d.status !== statusFilter) return false;
        const pid = d.project?._id || d.project;
        if (projectFilter !== "All" && pid !== projectFilter) return false;
        return true;
      })
      .sort(
        (a, b) => new Date(b.deployedAt || b.createdAt) - new Date(a.deployedAt || a.createdAt)
      );
  }, [deployments, focusId, stageFilter, statusFilter, projectFilter]);

  const successCount = deployments.filter((d) => d.status === "Success").length;
  const prodCount = deployments.filter((d) => d.stage === "Production").length;
  const successRate = deployments.length
    ? Math.round((successCount / deployments.length) * 100)
    : 100;

  const openCreate = () => {
    setEditing(null);
    setForm({ ...EMPTY_FORM, project: projects[0]?._id || "" });
    setFormError("");
    setModalOpen(true);
  };

  const openEdit = (dep) => {
    setEditing(dep);
    setForm({
      project: dep.project?._id || dep.project || "",
      version: dep.version || "",
      stage: dep.stage || "Development",
      status: dep.status || "Success",
    });
    setFormError("");
    setModalOpen(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    if (!form.project || !form.version.trim()) {
      setFormError("Target project and release version are required.");
      return;
    }
    setSaving(true);
    setFormError("");
    try {
      if (editing) {
        await updateDeployment(editing._id, form);
      } else {
        await createDeployment(form);
      }
      setModalOpen(false);
    } catch (err) {
      setFormError(extractErrorMessage(err, "Unable to save deployment"));
    } finally {
      setSaving(false);
    }
  };

  const promoteStage = async (dep) => {
    const idx = DEPLOY_STAGES.indexOf(dep.stage);
    if (idx === -1 || idx >= DEPLOY_STAGES.length - 1) return;
    const nextStage = DEPLOY_STAGES[idx + 1];
    try {
      await updateDeployment(dep._id, { stage: nextStage, status: "Success" });
    } catch {
      // Handled via UI state
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await deleteDeployment(deleteTarget._id);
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
            <RocketIcon size={24} style={{ color: "var(--gold-bright)" }} />
            Release Pipelines
            <span className="badge badge-gold tabular">{deployments.length}</span>
          </h1>
          <p className="page-subtitle">
            {successRate}% success rate · {prodCount} production releases tracked
          </p>
        </div>

        <div className="page-actions">
          {focusId && (
            <button type="button" className="btn-secondary" onClick={() => setSearchParams({})}>
              Show All Deployments
            </button>
          )}
          <button
            type="button"
            className="btn-gold"
            onClick={openCreate}
            disabled={projects.length === 0}
          >
            <PlusIcon size={16} />
            Record Release
          </button>
        </div>
      </div>

      <div className="toolbar">
        <div className="toolbar-group">
          <div className="tabs">
            {["All", ...DEPLOY_STAGES].map((st) => (
              <button
                key={st}
                type="button"
                className={`tab-btn ${stageFilter === st ? "active" : ""}`}
                onClick={() => setStageFilter(st)}
              >
                {st}
              </button>
            ))}
          </div>
        </div>

        <div className="toolbar-group">
          <select
            className="toolbar-select"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            aria-label="Filter by status"
          >
            <option value="All">All Outcomes</option>
            <option value="Success">Success</option>
            <option value="Failed">Failed</option>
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
            <RocketIcon size={24} />
          </div>
          <h3 style={{ fontSize: 16 }}>
            {projects.length === 0
              ? "Create a project before logging deployments"
              : "No deployments match the selected filters"}
          </h3>
          <p style={{ fontSize: 13, color: "var(--muted)" }}>
            Record a build release and promote it across environment gates.
          </p>
        </div>
      ) : (
        <div className="card-grid">
          {filtered.map((dep) => {
            const stageIdx = DEPLOY_STAGES.indexOf(dep.stage);
            const canPromote = stageIdx >= 0 && stageIdx < DEPLOY_STAGES.length - 1;
            const nextStage = canPromote ? DEPLOY_STAGES[stageIdx + 1] : null;
            const isOk = dep.status === "Success";

            return (
              <div
                key={dep._id}
                className={`entity-card ${dep._id === focusId ? "focused" : ""}`}
                style={{ borderTopColor: isOk ? "var(--green)" : "var(--red)" }}
              >
                <div className="entity-card-head">
                  <div>
                    <h4 className="entity-card-title mono">{dep.version}</h4>
                    <small>
                      {dep.project?.name || "Unassigned"} · {timeAgo(dep.deployedAt)}
                    </small>
                  </div>
                  <span className={`badge ${isOk ? "badge-green" : "badge-red"}`}>
                    {dep.status}
                  </span>
                </div>

                <div>
                  <div
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      fontSize: 11.5,
                      color: "var(--muted)",
                      marginBottom: 6,
                    }}
                  >
                    <span>Pipeline Gate</span>
                    <strong style={{ color: "var(--gold-bright)" }}>{dep.stage}</strong>
                  </div>
                  <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 5 }}>
                    {DEPLOY_STAGES.map((st, idx) => {
                      const active = idx <= stageIdx;
                      const bg = !active
                        ? "rgba(142, 164, 202, 0.16)"
                        : !isOk && idx === stageIdx
                          ? "var(--red)"
                          : idx === stageIdx
                            ? "var(--gold)"
                            : "var(--green)";
                      return (
                        <div
                          key={st}
                          title={st}
                          style={{ height: 6, borderRadius: 999, background: bg }}
                        />
                      );
                    })}
                  </div>
                </div>

                <div className="entity-card-footer">
                  {canPromote ? (
                    <button
                      type="button"
                      className="btn-navy btn-sm"
                      onClick={() => promoteStage(dep)}
                    >
                      Promote to {nextStage}
                      <ArrowRightIcon size={13} />
                    </button>
                  ) : (
                    <span className="badge badge-gold">Production Live</span>
                  )}

                  <div style={{ display: "flex", gap: 6 }}>
                    <button
                      type="button"
                      className="btn-secondary btn-sm"
                      onClick={() => openEdit(dep)}
                      aria-label="Edit deployment"
                    >
                      <EditIcon size={13} />
                    </button>
                    <button
                      type="button"
                      className="btn-danger btn-sm"
                      onClick={() => setDeleteTarget(dep)}
                      aria-label="Delete deployment"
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
        title={editing ? `Edit Release · ${editing.version}` : "Record New Deployment"}
        subtitle="Track artifact versions across corporate release gates"
      >
        <form onSubmit={handleSave}>
          <div className="form-grid">
            <div className="form-field full">
              <label htmlFor="dep-proj">Project</label>
              <select
                id="dep-proj"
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
              <label htmlFor="dep-ver">Release Version</label>
              <input
                id="dep-ver"
                className="mono"
                value={form.version}
                onChange={(e) => setForm((f) => ({ ...f, version: e.target.value }))}
                placeholder="e.g. v2.4.0-rc1"
              />
            </div>

            <div className="form-field">
              <label htmlFor="dep-stage">Environment Stage</label>
              <select
                id="dep-stage"
                value={form.stage}
                onChange={(e) => setForm((f) => ({ ...f, stage: e.target.value }))}
              >
                {DEPLOY_STAGES.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </div>

            <div className="form-field">
              <label htmlFor="dep-status">Deployment Status</label>
              <select
                id="dep-status"
                value={form.status}
                onChange={(e) => setForm((f) => ({ ...f, status: e.target.value }))}
              >
                <option value="Success">Success</option>
                <option value="Failed">Failed</option>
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
              {saving ? "Saving..." : editing ? "Save Changes" : "Record Deployment"}
            </button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete Deployment Record"
        message={
          deleteTarget
            ? `Delete release "${deleteTarget.version}" (${deleteTarget.stage})?`
            : ""
        }
        confirmLabel="Delete Release"
        busy={deleting}
        onConfirm={handleConfirmDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
