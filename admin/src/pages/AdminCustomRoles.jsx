import { useRef, useState } from "react";
import { adminRequest } from "../auth/adminApi";
import { menuGroups } from "../auth/adminMenu";

const actions = ["view", "create", "edit", "delete", "export"];
const exportFeatures = new Set(["seeker_profile", "recruiter_profile", "subscribed_recruiters"]);

export default function AdminCustomRoles({ roles, setRoles }) {
  const dialog = useRef(null);
  const [editing, setEditing] = useState(null);
  const [name, setName] = useState("");
  const [permissions, setPermissions] = useState({});
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  function open(role) {
    setEditing(role);
    setName(role?.name || "");
    setPermissions(role?.permissions || {});
    setError("");
    dialog.current.showModal();
  }

  async function save(event) {
    event.preventDefault();
    setBusy(true);
    setError("");
    try {
      const role = await adminRequest(editing ? "/admin/roles/" + editing.id : "/admin/roles", {
        method: editing ? "PUT" : "POST", body: { name, permissions },
      });
      setRoles((current) => editing
        ? current.map((entry) => entry.id === role.id ? role : entry)
        : [...current, role]);
      dialog.current.close();
    } catch (failure) {
      setError(failure.message);
    } finally {
      setBusy(false);
    }
  }

  async function remove(role) {
    if (!window.confirm("Delete the role " + role.name + "?")) return;
    setBusy(true);
    setError("");
    try {
      await adminRequest("/admin/roles/" + role.id, { method: "DELETE" });
      setRoles((current) => current.filter(({ id }) => id !== role.id));
    } catch (failure) {
      setError(failure.message);
    } finally {
      setBusy(false);
    }
  }

  function toggle(key, action, enabled) {
    setPermissions((current) => {
      const selected = current[key] || [];
      return {
        ...current,
        [key]: enabled ? [...selected, action] : selected.filter((item) => item !== action),
      };
    });
  }

  return (
    <section className="role-table-card custom-roles" aria-labelledby="custom-roles-title">
      <header className="role-toolbar">
        <h2 id="custom-roles-title">Custom Roles</h2>
        <button type="button" className="role-primary role-add-user" disabled={busy} onClick={() => open(null)}>Add Role</button>
      </header>
      {!roles.length && <p>No custom roles yet.</p>}
      {roles.map((role) => (
        <div className="custom-role-row" key={role.id}>
          <span>{role.name}</span>
          <div className="role-actions">
            <button type="button" disabled={busy} onClick={() => open(role)}>Edit</button>
            <button type="button" className="role-delete" disabled={busy} onClick={() => remove(role)}>Delete</button>
          </div>
        </div>
      ))}
      {error && <p role="alert">{error}</p>}
      <dialog ref={dialog} className="role-dialog" aria-labelledby="custom-role-dialog-title"
        onCancel={(event) => { if (busy) event.preventDefault(); }}>
        <form onSubmit={save}>
          <header className="role-dialog-header">
            <h2 id="custom-role-dialog-title">{editing ? "Edit Role" : "Add Role"}</h2>
          </header>
          <div className="role-dialog-body">
            <div className="role-fields">
              <label>Role name
                <input value={name} maxLength={100} required onChange={(event) => setName(event.target.value)} />
              </label>
            </div>
            {menuGroups.map(({ label, items }) => (
              <fieldset key={label} className="custom-role-group">
                <legend>{label}</legend>
                {items.filter(({ key }) => key !== "staff_management").map(({ key, label: title }) => (
                  <fieldset key={key} className="custom-role-actions">
                    <legend>{title}</legend>
                    {actions.filter((action) => action !== "export" || exportFeatures.has(key)).map((action) => (
                      <label key={action}>
                        <input type="checkbox" checked={permissions[key]?.includes(action) || false}
                          onChange={(event) => toggle(key, action, event.target.checked)} />
                        {action}
                      </label>
                    ))}
                  </fieldset>
                ))}
              </fieldset>
            ))}
          </div>
          <footer className="role-dialog-footer">
            {error && <p role="alert">{error}</p>}
            <button type="button" className="role-secondary" disabled={busy} onClick={() => dialog.current.close()}>Cancel</button>
            <button type="submit" className="role-primary" disabled={busy}>{busy ? "Saving..." : "Save Role"}</button>
          </footer>
        </form>
      </dialog>
    </section>
  );
}
