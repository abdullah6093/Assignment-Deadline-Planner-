export default function ConfirmDialog({ task, onConfirm, onCancel }) {
  if (!task) return null;

  return (
    <div
      className="modal-overlay confirm-dialog"
      role="alertdialog"
      aria-modal="true"
      aria-labelledby="confirm-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onCancel();
      }}
    >
      <div className="modal-box confirm-box">
        <h2 id="confirm-title" className="confirm-title">
          ⚠ Delete Assignment?
        </h2>
        <p className="confirm-message">
          Are you sure you want to delete &ldquo;{task.title}&rdquo;? This cannot be undone.
        </p>
        <div className="confirm-actions">
          <button type="button" className="btn btn-danger" onClick={() => onConfirm(task)}>
            Yes, Delete
          </button>
          <button type="button" className="btn btn-outline" onClick={onCancel}>
            Cancel
          </button>
        </div>
      </div>
    </div>
  );
}
