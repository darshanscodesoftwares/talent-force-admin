import { useEffect, useRef } from "react";
import "./EndDateEditModal.css";
import "./SchoolBoardFilter.css";

export default function SchoolBoardEditModal({ name, onChange, onSave, onClose, busy, error }) {
  const dialogRef = useRef(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog.open) dialog.showModal();
  }, []);

  return (
    <dialog
      ref={dialogRef}
      className="enddateeditmodal-content school-board-edit-dialog"
      aria-labelledby="school-board-edit-title"
      onCancel={(event) => {
        event.preventDefault();
        if (!busy) onClose();
      }}
    >
      <h3 id="school-board-edit-title">Edit School Board</h3>
      <form onSubmit={onSave}>
        <div className="enddateeditmodal-body">
          <label htmlFor="school-board-edit-name">School Board</label>
          <input
            id="school-board-edit-name"
            type="text"
            value={name}
            onChange={(event) => onChange(event.target.value)}
            maxLength={255}
            disabled={busy}
            required
          />
          {error && <p role="alert" className="school-board-save-error">{error}</p>}
        </div>
        <div className="enddateeditmodal-actions">
          <button type="button" className="enddateeditmodal-cancel-btn" disabled={busy} onClick={onClose}>
            Cancel
          </button>
          <button type="submit" className="enddateeditmodal-primary-btn" disabled={busy || !name.trim()}>
            {busy ? "Saving…" : "Save"}
          </button>
        </div>
      </form>
    </dialog>
  );
}
