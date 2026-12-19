import { useEffect } from "react";
import "./ScreenshotProtection.css";

const inactiveClass = "screenshot-protection-inactive";

export default function ScreenshotProtection() {
  useEffect(() => {
    const hideContent = () => {
      document.body.classList.add(inactiveClass);
    };

    const syncVisibility = () => {
      const isInactive =
        document.visibilityState !== "visible" || !document.hasFocus();
      document.body.classList.toggle(inactiveClass, isInactive);
    };

    const preventContextMenu = (event) => event.preventDefault();
    const preventClipboard = (event) => event.preventDefault();
    // Web pages can suppress browser printing, but cannot control OS-level capture tools.
    const preventPrintShortcut = (event) => {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "p") {
        event.preventDefault();
      }
    };

    window.addEventListener("blur", hideContent);
    window.addEventListener("focus", syncVisibility);
    window.addEventListener("pagehide", hideContent);
    window.addEventListener("pageshow", syncVisibility);
    window.addEventListener("freeze", hideContent);
    window.addEventListener("resume", syncVisibility);
    document.addEventListener("visibilitychange", syncVisibility);
    document.addEventListener("contextmenu", preventContextMenu, true);
    document.addEventListener("copy", preventClipboard, true);
    document.addEventListener("cut", preventClipboard, true);
    document.addEventListener("keydown", preventPrintShortcut, true);

    syncVisibility();

    return () => {
      window.removeEventListener("blur", hideContent);
      window.removeEventListener("focus", syncVisibility);
      window.removeEventListener("pagehide", hideContent);
      window.removeEventListener("pageshow", syncVisibility);
      window.removeEventListener("freeze", hideContent);
      window.removeEventListener("resume", syncVisibility);
      document.removeEventListener("visibilitychange", syncVisibility);
      document.removeEventListener("contextmenu", preventContextMenu, true);
      document.removeEventListener("copy", preventClipboard, true);
      document.removeEventListener("cut", preventClipboard, true);
      document.removeEventListener("keydown", preventPrintShortcut, true);
      document.body.classList.remove(inactiveClass);
    };
  }, []);

  return null;
}
