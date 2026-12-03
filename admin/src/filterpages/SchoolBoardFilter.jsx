import { useContext, useState } from "react";
import { Link } from "react-router-dom";
import { AiOutlineDelete } from "react-icons/ai";
import { BiSolidEdit } from "react-icons/bi";
import { IoChevronBackOutline } from "react-icons/io5";
import { toast } from "react-toastify";
import { SchoolBoardContext } from "../UseContexts/RecruiterUseContext/JobPostContext/SchoolBoardContext.jsx";
import SchoolBoardEditModal from "./SchoolBoardEditModal.jsx";
import "./WorkTypeFilter.css";
import "./SchoolBoardFilter.css";

function formatDate(value) {
  return value ? new Date(value).toLocaleDateString("en-IN") : "—";
}

export default function SchoolBoardFilter() {
  const { boards, loading, loadError, fetchBoards, createBoard, updateBoard, deleteBoard } =
    useContext(SchoolBoardContext);
  const [form, setForm] = useState(null);
  const [busy, setBusy] = useState(false);
  const [saveError, setSaveError] = useState("");
  const editing = form != null && form.id !== null;

  async function saveBoard(event) {
    event.preventDefault();
    const name = form.name.trim();
    if (!name || busy) return;

    setBusy(true);
    setSaveError("");
    try {
      if (form.id === null) {
        await createBoard(name);
        toast.success("School board created");
      } else {
        await updateBoard(form.id, name);
        toast.success("School board updated");
      }
      setForm(null);
    } catch (error) {
      const message = error.response?.data?.message || "Could not save the school board.";
      if (editing) setSaveError(message);
      else toast.error(message);
    } finally {
      setBusy(false);
    }
  }

  async function removeBoard(board) {
    if (busy) return;

    setBusy(true);
    try {
      await deleteBoard(board.id);
      if (form?.id === board.id) setForm(null);
      toast.success("School board deleted");
    } catch (error) {
      toast.error(error.response?.data?.message || "Could not delete the school board.");
    } finally {
      setBusy(false);
    }
  }

  const addForm = form && !editing && (
    <form className="school-board-form" onSubmit={saveBoard}>
      <label htmlFor="school-board-name">School board name</label>
      <input
        id="school-board-name"
        value={form.name}
        onChange={(event) => setForm({ ...form, name: event.target.value })}
        maxLength={255}
        disabled={busy}
        required
      />
      <button className="worktypefilter-add-btn" disabled={busy || !form.name.trim()}>
        Create
      </button>
      <button
        type="button"
        className="enddateeditmodal-cancel-btn school-board-add-cancel"
        disabled={busy}
        onClick={() => setForm(null)}
      >
        Cancel
      </button>
    </form>
  );

  return (
    <div className="worktypefilter-container">
      <div className="worktypefilter-rec">
        <section className="worktypefilter-section">
          <div className="worktypefilter-header">
            <h2>
              <Link className="worktypefilter-title school-board-back-link" to="/dashboard/job-post-filter">
                <IoChevronBackOutline /> School Board List
              </Link>
            </h2>
            <button
              type="button"
              className="worktypefilter-add-btn"
              disabled={busy}
              onClick={() => setForm({ id: null, name: "" })}
            >
              Add School Board
            </button>
          </div>

          {addForm}

          {editing && (
            <SchoolBoardEditModal
              name={form.name}
              onChange={(name) => setForm({ ...form, name })}
              onSave={saveBoard}
              onClose={() => setForm(null)}
              busy={busy}
              error={saveError}
            />
          )}

          {loading && <p role="status">Loading school boards…</p>}
          {loadError && (
            <p role="alert">
              {loadError} <button type="button" onClick={fetchBoards}>Retry</button>
            </p>
          )}
          {!loading && !loadError && (
            <div className="worktypefilter-table-container">
              <table className="worktypefilter-table">
                <thead>
                  <tr>
                    <th>School Board</th>
                    <th>Created on</th>
                    <th>Updated on</th>
                    <th>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {boards.length === 0 && (
                    <tr><td colSpan={4}>No school boards added yet.</td></tr>
                  )}
                  {boards.map((board) => (
                    <tr key={board.id}>
                      <td>{board.admin_school_board}</td>
                      <td>{formatDate(board.created_at)}</td>
                      <td>{formatDate(board.updated_at)}</td>
                      <td className="worktypefilter-actions">
                        <button
                          type="button"
                          className="worktypefilter-btn view-btn"
                          aria-label={`Edit ${board.admin_school_board}`}
                          disabled={busy}
                          onClick={() => {
                            setSaveError("");
                            setForm({ id: board.id, name: board.admin_school_board });
                          }}
                        >
                          <BiSolidEdit />
                        </button>
                        <button
                          type="button"
                          className="worktypefilter-btn delete-btn"
                          aria-label={`Delete ${board.admin_school_board}`}
                          disabled={busy}
                          onClick={() => removeBoard(board)}
                        >
                          <AiOutlineDelete />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
