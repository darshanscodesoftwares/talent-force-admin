import { createElement, Fragment, useState } from "react";
import { NavLink, useNavigate } from "react-router-dom";
import { IoClose, IoMenu } from "react-icons/io5";
import { SlLogout } from "react-icons/sl";
import { toast } from "react-toastify";
import { adminRequest } from "../auth/adminApi";
import { canAccess, menuGroups } from "../auth/adminMenu";
import { useAdminSession } from "../auth/adminSession";
import adminLogo from "../assets/adminlogo.png";
import LogoutModal from "../editpages/LogoutModal";
import "./Sidebar.css";

const staffManagementItem = menuGroups.flatMap(({ items }) => items)
  .find(({ key }) => key === "staff_management");

export default function Sidebar({ collapsed, onToggle }) {
  const navigate = useNavigate();
  const { admin, setAdmin } = useAdminSession();
  const [showLogoutModal, setShowLogoutModal] = useState(false);
  const [loading, setLoading] = useState(false);

  async function handleLogout() {
    setLoading(true);
    try {
      await adminRequest("/admin-logout", { method: "POST" });
      setAdmin(null);
      setShowLogoutModal(false);
      navigate("/", { replace: true });
    } catch (error) {
      toast.error(error.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <aside className={`sidebar${collapsed ? " collapsed" : ""}`}>
      <nav>
        <button type="button" className="sidebar-toggle-btn" onClick={onToggle}
          aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}>
          {collapsed ? <IoMenu /> : <IoClose />}
        </button>
        <img src={adminLogo} alt="HireEzee" className="sidebar-logo" />
        {menuGroups.map(({ label, items }) => {
          const allowed = items.filter(({ key }) => key !== "staff_management" && canAccess(admin, key));
          return (
            <Fragment key={label}>
              {allowed.length > 0 && (
                <div className="sidebar-section">
                  <p className="section-title">{label.toUpperCase()}</p>
                  <ul>
                    {allowed.map(({ key, label: text, path, icon: Icon }) => (
                      <li key={key}>
                        <NavLink to={path} end={key === "dashboard"} className="nav-link" aria-label={text}>
                          {createElement(Icon, { className: "icon", "aria-hidden": true })} {text}
                        </NavLink>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
              {label === "General" && staffManagementItem && canAccess(admin, staffManagementItem.key) && (
                <div className="sidebar-section">
                  <p className="section-title">USER MANAGEMENT</p>
                  <ul>
                    <li>
                      <NavLink
                        to={staffManagementItem.path}
                        className="nav-link"
                        aria-label={staffManagementItem.label}
                      >
                        {createElement(staffManagementItem.icon, { className: "icon", "aria-hidden": true })}
                        {staffManagementItem.label}
                      </NavLink>
                    </li>
                  </ul>
                </div>
              )}
            </Fragment>
          );
        })}
        <div className="sidebar-section">
          <p className="section-title">OTHER</p>
          <ul>
            <li>
              <button type="button" onClick={() => setShowLogoutModal(true)} className="logout-btn" disabled={loading}>
                <SlLogout className="icon" /> {loading ? "Logging out..." : "Logout"}
              </button>
            </li>
          </ul>
        </div>
      </nav>
      <LogoutModal isOpen={showLogoutModal} onConfirm={handleLogout} onCancel={() => setShowLogoutModal(false)} />
    </aside>
  );
}
