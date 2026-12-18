import { useEffect, useState } from "react";
import { toast } from "react-toastify";
import { adminRequest, adminSessionExpiredEvent } from "./adminApi";
import { AdminSessionContext, sessionExpiredMessage } from "./adminSession";

const adminSessionMaxMs = 60 * 60 * 1000;

export default function AdminSessionProvider({ children }) {
  const [admin, setAdmin] = useState(null);
  const [pending, setPending] = useState(window.isSecureContext);

  useEffect(() => {
    if (!admin) return;
    const serverRemaining = admin.session_expires_in_ms;
    const remaining = Number.isFinite(serverRemaining)
      ? Math.max(0, Math.min(serverRemaining, adminSessionMaxMs))
      : adminSessionMaxMs;
    const expiresAt = Date.now() + remaining;

    function handleExpiredSession() {
      setAdmin(null);
      toast.warning(sessionExpiredMessage, { toastId: adminSessionExpiredEvent, position: "top-right" });
    }
    function checkExpiry() {
      if (Date.now() >= expiresAt) handleExpiredSession();
    }

    const timer = window.setTimeout(handleExpiredSession, remaining);
    window.addEventListener(adminSessionExpiredEvent, handleExpiredSession);
    window.addEventListener("focus", checkExpiry);
    document.addEventListener("visibilitychange", checkExpiry);
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener(adminSessionExpiredEvent, handleExpiredSession);
      window.removeEventListener("focus", checkExpiry);
      document.removeEventListener("visibilitychange", checkExpiry);
    };
  }, [admin]);

  useEffect(() => {
    if (!window.isSecureContext) return;
    const abort = new AbortController();
    adminRequest("/admin/session/status", { signal: abort.signal })
      .then((session) => { if (!abort.signal.aborted) setAdmin(session); })
      .catch((error) => {
        if (!abort.signal.aborted) console.error("Could not check admin session:", error.message);
      })
      .finally(() => { if (!abort.signal.aborted) setPending(false); });
    return () => abort.abort();
  }, []);

  return (
    <AdminSessionContext.Provider value={{ admin, setAdmin, pending, signIn: setAdmin }}>
      {children}
    </AdminSessionContext.Provider>
  );
}
