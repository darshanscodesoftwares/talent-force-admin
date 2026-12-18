import { Navigate, useLocation } from "react-router-dom";
import { useAdminSession } from "./adminSession";
import { canAccess, firstAllowedPage, routeFeature } from "./adminMenu";

export default function ProtectedRoute({ children }) {
  const { admin, pending } = useAdminSession();
  const { pathname } = useLocation();
  if (pending) return <p role="status">Checking admin session...</p>;
  if (!admin) return <Navigate to="/" replace />;

  const page = pathname.toLowerCase().replace(/\/+$/, "");
  const allowed = canAccess(admin, routeFeature(page));
  const firstPage = firstAllowedPage(admin);
  if (!allowed && page !== "/dashboard/no-access") {
    if (page === "/dashboard") return <Navigate to={firstPage} replace />;
    return <main className="p-6">
      <h1>Access denied</h1>
      <p>This page is not assigned to your account.</p>
      <a href={firstPage}>Go to your first available page</a>
    </main>;
  }
  return children;
}
