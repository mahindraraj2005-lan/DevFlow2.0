import Modal from "./Modal";
import { AlertTriangleIcon } from "./Icons";

export default function ConfirmDialog({
  open,
  title = "Confirm Action",
  message,
  confirmLabel = "Confirm",
  danger = true,
  busy = false,
  onConfirm,
  onCancel,
}) {
  return (
    <Modal open={open} onClose={onCancel} title={title} width={440}>
      <div className="confirm-body">
        <div className={`confirm-icon ${danger ? "danger" : "gold"}`}>
          <AlertTriangleIcon size={22} />
        </div>
        <p className="confirm-msg">{message}</p>
      </div>
      <div className="modal-actions">
        <button type="button" className="btn-secondary" onClick={onCancel} disabled={busy}>
          Cancel
        </button>
        <button
          type="button"
          className={danger ? "btn-danger" : "btn-gold"}
          onClick={onConfirm}
          disabled={busy}
        >
          {busy ? "Processing..." : confirmLabel}
        </button>
      </div>
    </Modal>
  );
}
