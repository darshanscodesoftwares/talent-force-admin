import { useEffect, useRef, useState } from "react";
import { LuEye, LuEyeOff, LuPencil, LuPlus, LuTrash2, LuX } from "react-icons/lu";
import { toast } from "react-toastify";
import { adminRequest } from "../auth/adminApi";
import { useAdminSession } from "../auth/adminSession";
import { menuGroups } from "../auth/adminMenu";
import "./UserRoleManagement.css";

const dateFormat = new Intl.DateTimeFormat("en-IN");

const viewKeysForRole = (role) => Object.entries(role?.permissions || {})
  .filter(([, actions]) => Array.isArray(actions) && actions.includes("view"))
  .map(([key]) => key);

export default function UserRoleManagement() {
  const { admin } = useAdminSession();
  const isSuperAdmin = admin?.role === "super_admin";

  const dialog = useRef(null);
  const deleteDialog = useRef(null);
  const [users, setUsers] = useState(null);
  const [roles, setRoles] = useState(null);
  const [listError, setListError] = useState("");
  const [deleteError, setDeleteError] = useState("");
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deletingId, setDeletingId] = useState(null);
  const [editing, setEditing] = useState(null);
  const [details, setDetails] = useState({ name: "", phone: "", email: "" , });
  const [keys, setKeys] = useState([]);
  const [roleId, setRoleId] = useState("");
  const [roleName, setRoleName] = useState("");
  const [directPermissionEdits, setDirectPermissionEdits] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmation, setShowConfirmation] = useState(false);
  const [passwordInput, setPasswordInput] = useState("");
  const [confirmationInput, setConfirmationInput] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [visiblePasswords, setVisiblePasswords] = useState({});



  useEffect(() => {
    if (!isSuperAdmin) return;
    const abort = new AbortController();
    adminRequest("/admin/staff", { signal: abort.signal })
      .then(setUsers)
      .catch((failure) => { if (!abort.signal.aborted) setListError(failure.message); });
    adminRequest("/admin/roles", { signal: abort.signal })
      .then(setRoles)
      .catch((failure) => { if (!abort.signal.aborted) setListError(failure.message); });
    return () => abort.abort();
  }, [isSuperAdmin]);

  function openEditor(user = null) {
    dialog.current.querySelector("form").reset();
    setEditing(user);
    setDetails({ name: user?.name || "", phone: user?.phone_number || "", email: user?.email || "" });
    const selectedRole = roles?.find((role) => role.id === user?.custom_role_id);
    setKeys(user?.custom_role_id ? viewKeysForRole(selectedRole) : user?.menu_keys || []);
    setRoleId(user?.custom_role_id ? String(user.custom_role_id) : "");
    setRoleName(selectedRole?.name || user?.custom_role_name || "");
    setDirectPermissionEdits(false);
    setShowPassword(false);
    setShowConfirmation(false);
    setPasswordInput(user?.password || "");
    setConfirmationInput(user?.password || "");
    setError("");
    dialog.current.showModal();
    dialog.current.querySelector(".role-dialog-body").scrollTop = 0;
  }

  function changeDetails(event) {
    const { name, value } = event.target;
    setDetails((current) => ({ ...current, [name]: value }));
  }

  async function saveUser(event) {
    event.preventDefault();
    if (saving) return;
    const form = event.currentTarget;
    const fields = new FormData(event.currentTarget);
    const password = fields.get("password");
    if (password && (password.length < 8 || new TextEncoder().encode(password).length > 72)) {
      setError("Use at least 8 characters and at most 72 UTF-8 bytes.");
      return;
    }
    if (password !== fields.get("confirmPassword")) {
      setError("Passwords do not match.");
      event.currentTarget.elements.confirmPassword.focus();
      return;
    }
    setSaving(true);
    setError("");
    try {
      const user = await adminRequest(editing ? `/admin/staff/${editing.id}` : "/admin/staff", {
        method: editing ? "PUT" : "POST",
        body: {
          name: details.name.trim(),
          phone_number: details.phone.trim(),
          email: details.email.trim(),
          ...(password && { password }),
          menu_keys: roleId ? [] : (editing?.role === "super_admin" ? [] : keys),
          role_id: roleId ? Number(roleId) : null,
          role_name: roleName.trim() || null,
        },
      });
      const savedUser = {
        ...user,
        custom_role_name: roleName.trim() ||
          roles?.find((role) => role.id === user.custom_role_id)?.name ||
          null,
      };
      if (user.custom_role_id && roleName.trim()) {
        const rolePermissions = Object.fromEntries(keys.map((key) => [key, ["view"]]));
        setRoles((current) => current?.some((role) => role.id === user.custom_role_id)
          ? current
          : [...(current || []), { id: user.custom_role_id, name: roleName.trim(), permissions: rolePermissions }]);
      }
      setUsers((current) => editing
        ? current.map((entry) => entry.id === user.id ? { ...entry, ...savedUser } : entry)
        : [...current, savedUser]);
      toast.success(editing ? "Account updated" : "Staff account created");
      form.reset();
      setPasswordInput("");
      setConfirmationInput("");
      setShowPassword(false);
      setShowConfirmation(false);
      dialog.current.close();
    } catch (failure) {
      setError(failure.message);
    } finally {
      setSaving(false);
    }
  }

  function confirmDelete(user) {
    setDeleteTarget(user);
    setDeleteError("");
    deleteDialog.current.showModal();
  }

  async function deleteUser(event) {
    event.preventDefault();
    if (!deleteTarget || deletingId !== null) return;
    const user = deleteTarget;
    setDeletingId(user.id);
    setDeleteError("");
    try {
      await adminRequest(`/admin/staff/${user.id}`, { method: "DELETE" });
      setUsers((current) => current.filter(({ id }) => id !== user.id));
      deleteDialog.current.close();
      toast.success("Staff account deleted successfully");
    } catch (failure) {
      setDeleteError(failure.message);
    } finally {
      setDeletingId(null);
    }
  }

  if (!isSuperAdmin) {
    return (
      <main className="role-management">
        <h1>Access denied</h1>
        <p role="alert">Only super admins can manage staff accounts.</p>
      </main>
    );
  }

  return (
    <div className="role-management">
      <header className="role-toolbar">
        <div>
          <h1>User Roles Management</h1>
          <p>Create staff accounts and choose which admin pages each person can access.</p>
        </div>
        <button type="button" className="role-primary role-add-user" disabled={!users || !roles} onClick={() => openEditor()}>
          <LuPlus aria-hidden="true" /> Add User
        </button>
      </header>
      <section className="role-table-card" aria-label="Admin accounts">
        {listError ? <p role="alert">{listError}</p> : !users ? <p role="status">Loading admin accounts...</p> : (
          <div className="role-table-scroll">
            <table className="role-table">
              <thead><tr>{["S.No", "User", "Phone Number", "Mail ID", "Password", "Role", "Created", "Action"].map((label) => (
                <th key={label} scope="col">{label}</th>
              ))}</tr></thead>
              <tbody>
                {users.length === 0 ? <tr><td className="role-empty" colSpan={8}>No admin accounts found.</td></tr> :
                  users.map((user, index) => (
                    <tr key={user.id}>
                      <td>{index + 1}</td>
                      <td>{user.name || "—"}</td>
                      <td>{user.phone_number || "—"}</td>
                      <td>{user.email}</td>
                      {/* <td><span aria-label="Password stored securely">{visiblePasswords[user.id]
        ? user.password || "Not available"
        : "••••••••"}</span></td> */}
                      {/*  <td>
                        <div className="role-password-cell">
                          <span>
                            {visiblePasswords[user.id]
                              ? user.password || "Not available"
                              : "••••••••"}
                          </span>

                          <button
                            type="button"
                            className="role-password-eye"
                            aria-label={visiblePasswords[user.id] ? "Hide password" : "Show password"}
                            onClick={() =>
                              setVisiblePasswords((current) => ({
                                ...current,
                                [user.id]: !current[user.id]
                              }))
                            }
                          >
                            {visiblePasswords[user.id]
                              ? <LuEyeOff aria-hidden="true" />
                              : <LuEye aria-hidden="true" />}
                          </button>
                        </div>
                      </td>*/}

                      <td>
                        <div className="role-password-cell">
                          <span className="role-password-text">
                            {visiblePasswords[user.id]
                              ? user.password || "Not available"
                              : "••••••••"}
                          </span>

                          <button
                            type="button"
                            className="role-password-eye"
                            aria-label={
                              visiblePasswords[user.id]
                                ? "Hide password"
                                : "Show password"
                            }
                            title={
                              visiblePasswords[user.id]
                                ? "Hide password"
                                : "Show password"
                            }
                            onClick={() =>
                              setVisiblePasswords((current) => ({
                                ...current,
                                [user.id]: !current[user.id],
                              }))
                            }
                          >
                            {visiblePasswords[user.id] ? (
                              <LuEyeOff aria-hidden="true" />
                            ) : (
                              <LuEye aria-hidden="true" />
                            )}
                          </button>
                        </div>
                      </td>


                      <td><span className="role-badge">{user.role === "super_admin"
                        ? "Super Admin" : user.custom_role_name ||
                          roles?.find((role) => role.id === user.custom_role_id)?.name || "Staff"}</span></td>
                      <td>{dateFormat.format(new Date(user.created_at))}</td>
                      <td>{(user.role === "sub_admin" || user.id === admin?.id) ? <div className="role-actions">
                        <button type="button" aria-label={`Edit account for ${user.email}`} disabled={!roles} onClick={() => openEditor(user)}>
                          <LuPencil aria-hidden="true" />
                        </button>
                        {user.role === "sub_admin" && <button type="button" className="role-delete" aria-label={`Delete ${user.email}`}
                          disabled={deletingId !== null} onClick={() => confirmDelete(user)}>
                          <LuTrash2 aria-hidden="true" />
                        </button>}
                      </div> : "—"}</td>
                    </tr>
                  ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
      <dialog ref={deleteDialog} className="role-dialog role-delete-dialog"
        aria-labelledby="role-delete-title" aria-describedby="role-delete-description"
        onCancel={(event) => { if (deletingId !== null) event.preventDefault(); }}>
        <form onSubmit={deleteUser}>
          <header className="role-dialog-header">
            <h2 id="role-delete-title">Delete staff account?</h2>
          </header>
          <div className="role-dialog-body">
            <p id="role-delete-description">
              Permanently delete <strong>{deleteTarget?.email}</strong> and its permissions, sessions, notifications, and login history?
            </p>
          </div>
          <footer className="role-dialog-footer">
            {deleteError && <p role="alert">{deleteError}</p>}
            <button type="button" className="role-secondary" disabled={deletingId !== null}
              onClick={() => deleteDialog.current.close()}>Cancel</button>
            <button type="submit" className="role-primary role-danger" disabled={deletingId !== null}>
              {deletingId !== null ? "Deleting..." : "Delete account"}
            </button>
          </footer>
        </form>
      </dialog>
      <dialog ref={dialog} className="role-dialog" aria-labelledby="role-dialog-title"
        onCancel={(event) => { if (saving) event.preventDefault(); }}
        onClose={() => {
          setPasswordInput("");
          setConfirmationInput("");
          dialog.current.querySelector("form").reset();
        }}>
        <form onSubmit={saveUser}>
          <header className="role-dialog-header">
            <div>
              <h2 id="role-dialog-title">{editing ? "Edit User" : "Add New User"}</h2>
              <p>{editing ? "Update account details." : "Create a staff account with specific permissions."}</p>
            </div>
            <button type="button" aria-label="Close" disabled={saving} onClick={() => dialog.current.close()}>
              <LuX aria-hidden="true" />
            </button>
          </header>
          <div className="role-dialog-body">
            <div className="role-fields">
              <label>Name <span>(optional)</span>
                <input name="name" value={details.name} onChange={changeDetails} autoComplete="off" placeholder="Full name" maxLength={100} disabled={saving} />
              </label>
              <label>Phone number <span>(optional)</span>
                <input name="phone" value={details.phone} onChange={changeDetails} type="tel" autoComplete="off" placeholder="Phone number" maxLength={32} disabled={saving} />
              </label>
              <label>Email
                <input name="email" value={details.email} onChange={changeDetails} type="email" placeholder="name@example.com" autoComplete="off" maxLength={255} disabled={saving} required />
              </label>
              {/* <div>

                <label htmlFor="staff-password">
                  {editing ? "New Password" : "Password"}
                </label>
                <div className="role-password">
                  <input id="staff-password" name="password" type={showPassword ? "text" : "password"}
                    value={passwordInput} onChange={(event) => setPasswordInput(event.target.value)}
                    autoComplete="new-password" minLength={8} placeholder={editing ? "Enter a new password" : "At least 8 characters"}
                    disabled={saving} required={!editing} />
                  <button type="button" aria-label={showPassword ? "Hide password" : "Show password"}
                    onClick={() => setShowPassword((visible) => !visible)}>
                    {showPassword ? <LuEyeOff aria-hidden="true" /> : <LuEye aria-hidden="true" />}
                  </button>
                </div>
              </div> */}


              {/* <div>
                <label htmlFor="staff-password">
                  {editing ? "New Password" : "Password"}
                </label>

                <div className="role-password">                 
                  <input
                    id="staff-password"
                    name="password"
                    type={showPassword ? "text" : "password"}
                    value={passwordInput}
                    onChange={(event) => setPasswordInput(event.target.value)}
                    autoComplete="new-password"
                    minLength={8}
                    placeholder={editing ? "Enter a new password" : "At least 8 characters"}
                    disabled={saving}
                    required={!editing}
                  />

                  <button
                    type="button"
                    className="role-password-eye"
                    aria-label={showPassword ? "Hide password" : "Show password"}
                    title={showPassword ? "Hide password" : "Show password"}
                    onClick={() => setShowPassword((visible) => !visible)}
                  >
                    {showPassword ? (
                      <LuEyeOff aria-hidden="true" />
                    ) : (
                      <LuEye aria-hidden="true" />
                    )}
                  </button>
                </div>
              </div>
 */}

              <div>
                <label htmlFor="staff-password">
                  {editing ? "Password" : "Password"}
                </label>

                <div className="role-password">
                  <input
                    id="staff-password"
                    name="password"
                    type={showPassword ? "text" : "password"}
                    value={passwordInput}
                    onChange={(event) =>
                      setPasswordInput(event.target.value)
                    }
                    autoComplete="new-password"
                    minLength={8}
                    placeholder={
                      editing
                        ? "Current password"
                        : "At least 8 characters"
                    }
                    disabled={saving}
                    required={!editing}
                  />

                  <button
                    type="button"
                    className="role-password-eye"
                    onClick={() =>
                      setShowPassword((visible) => !visible)
                    }
                    aria-label={
                      showPassword ? "Hide password" : "Show password"
                    }
                  >
                    {showPassword ? <LuEyeOff /> : <LuEye />}
                  </button>
                </div>  
              </div>


                













              <div>
                <label htmlFor="staff-confirm-password">Confirm password</label>
                <div className="role-password">
                  <input id="staff-confirm-password" name="confirmPassword" type={showConfirmation ? "text" : "password"}
                    value={confirmationInput}
                    onChange={(event) => setConfirmationInput(event.target.value)}
                    autoComplete="new-password" placeholder="Re-enter password" disabled={saving} required={!editing} />
                  <button type="button" aria-label={showConfirmation ? "Hide confirmation password" : "Show confirmation password"}
                    onClick={() => setShowConfirmation((visible) => !visible)}>
                    {showConfirmation ? <LuEyeOff aria-hidden="true" /> : <LuEye aria-hidden="true" />}
                  </button>
                </div>
              </div>
              {editing?.role !== "super_admin" && (
                <label htmlFor="staff-role">
                  Role
                  <input
                    id="staff-role"
                    type="text"
                    value={roleName}
                    placeholder="Enter or select a role"
                    onChange={(event) => {
                      const name = event.target.value;
                      setRoleName(name);
                      const matchedRole = (roles || []).find(
                        (role) => role.name.toLowerCase() === name.trim().toLowerCase()
                      );
                      setRoleId(matchedRole ? String(matchedRole.id) : "");
                      if (matchedRole) setKeys(viewKeysForRole(matchedRole));
                      setDirectPermissionEdits(false);
                    }}
                    disabled={saving}
                  />
                </label>
              )}
            </div>
            {editing?.role !== "super_admin" && <>
              <h3>Permissions <span>{keys.length} enabled</span></h3>
              {directPermissionEdits && (
                <p className="role-permission-note">
                  Saving these changes removes this user from the shared role and applies permissions only to this account.
                </p>
              )}
              {menuGroups.map(({ label, items }) => (
                <fieldset key={label} className="role-permissions">
                  <legend>{label}</legend>
                  {items.filter(({ key }) => key !== "staff_management").map(({ key, label: feature }) => (
                    <label key={key}>
                      <span>{feature}</span>
                      <input type="checkbox" role="switch" checked={keys.includes(key)} disabled={saving}
                        onChange={(event) => {
                          const checked = event.target.checked;
                          if (roleId) {
                            setRoleId("");
                            setRoleName("");
                            setDirectPermissionEdits(true);
                          }
                          setKeys((current) => checked ? [...current, key] : current.filter((item) => item !== key));
                        }} />
                    </label>
                  ))}
                </fieldset>
              ))}
            </>}
          </div>
          <footer className="role-dialog-footer">
            {error && <p role="alert">{error}</p>}
            <button type="button" className="role-secondary" disabled={saving} onClick={() => dialog.current.close()}>Cancel</button>
            <button type="submit" disabled={saving} className={editing ? "role-primary" : "role-primary role-add-user"}>
              {saving ? "Saving..." : editing ? "Save Changes" : "Add User"}
            </button>
          </footer>
        </form>
      </dialog>
    </div>
  );
}
