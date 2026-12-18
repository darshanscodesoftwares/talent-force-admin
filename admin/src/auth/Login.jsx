import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import "./Login.css";
import { CiAt } from "react-icons/ci";
import { GoLock } from "react-icons/go";
import { PiEyeBold, PiEyeSlashBold } from "react-icons/pi";
import { toast } from "react-toastify";
import adminLogo from "../assets/adminlogo.png";
import { adminRequest } from "./adminApi";
import { useAdminSession } from "./adminSession";
import { firstAllowedPage } from "./adminMenu";

const Login = () => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [passkey, setPasskey] = useState("");
  const [showPasskey, setShowPasskey] = useState(false);
  const [requiresPasskey, setRequiresPasskey] = useState(false);
  const [checkingChallenge, setCheckingChallenge] = useState(true);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const { signIn, pending } = useAdminSession();

  useEffect(() => {
    const abort = new AbortController();
    adminRequest("/admin-login/challenge", { signal: abort.signal })
      .then(({ requires_passkey: required }) => {
        if (!abort.signal.aborted) setRequiresPasskey(required);
      })
      .catch((error) => {
        if (!abort.signal.aborted) {
          console.error("Could not check super admin passkey challenge:", error);
          toast.error(error.message || "Could not check passkey status.");
        }
      })
      .finally(() => {
        if (!abort.signal.aborted) setCheckingChallenge(false);
      });
    return () => abort.abort();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (pending) return;
    if (!window.isSecureContext) {
      toast.error("Open the panel over HTTPS or use localhost on the development machine.");
      return;
    }
    setLoading(true);

    try {
      const result = await adminRequest("/admin-login", { method: "POST", body: { email, password } });
      if (result.requires_passkey) {
        setPassword("");
        setRequiresPasskey(true);
        return;
      }
      const admin = await adminRequest("/admin/session");
      setPassword("");
      signIn(admin);
      navigate(firstAllowedPage(admin), { replace: true });
    } catch (error) {
      console.error("Login failed:", error);
      toast.error(error.message || "Something went wrong. Please try again.", {
        position: "top-right",
        autoClose: 2000,
      });
    } finally {
      setLoading(false);
    }
  };

  const handlePasskeySubmit = async (e) => {
    e.preventDefault();
    if (loading) return;
    setLoading(true);
    try {
      await adminRequest("/admin-login/verify-passkey", {
        method: "POST",
        body: { passkey },
      });
      const admin = await adminRequest("/admin/session");
      setPasskey("");
      signIn(admin);
      navigate(firstAllowedPage(admin), { replace: true });
    } catch (error) {
      console.error("Super admin passkey verification failed:", error);
      toast.error(error.message || "Passkey verification failed.", {
        position: "top-right",
        autoClose: 2000,
      });
      if (error.status === 429) {
        setRequiresPasskey(false);
        setPasskey("");
      } else if (error.message.includes("verification has expired")) {
        setRequiresPasskey(false);
        setPasskey("");
      }
    } finally {
      setLoading(false);
    }
  };

  const cancelPasskey = async () => {
    if (loading) return;
    setLoading(true);
    try {
      await adminRequest("/admin-login/cancel-challenge", { method: "POST" });
      setRequiresPasskey(false);
      setPasskey("");
    } catch (error) {
      toast.error(error.message || "Could not cancel passkey verification.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <div className="login-container">
        <div className="greet-card">
          <img src={adminLogo} alt="TalentForce Logo" className="login-logo" />

          <div className="login-title-wrap">
            <h2 className="login1">{requiresPasskey ? "Super Admin Verification" : "Welcome Back"}</h2>
            <h2 className="login2">{requiresPasskey
              ? "Enter the passkey to continue"
              : "Please Sign In To Continue"}</h2>
          </div>

          <div className="login-card">
            {requiresPasskey ? (
              <form className="login-form" onSubmit={handlePasskeySubmit}>
                <div className="form-group input-with-icon">
                  <label htmlFor="super-admin-passkey">Passkey</label>
                  <div className="input-wrapper">
                    <GoLock className="input-icon" />
                    <input
                      id="super-admin-passkey"
                      className="has-visibility-toggle"
                      type={showPasskey ? "text" : "password"}
                      value={passkey}
                      onChange={(e) => setPasskey(e.target.value)}
                      placeholder="Enter super admin passkey"
                      autoComplete="one-time-code"
                      maxLength={256}
                      required
                      autoFocus
                    />
                    <button
                      type="button"
                      className="eye-icon"
                      aria-label={showPasskey ? "Hide passkey" : "Show passkey"}
                      title={showPasskey ? "Hide passkey" : "Show passkey"}
                      onClick={() => setShowPasskey((visible) => !visible)}
                      disabled={loading}
                    >
                      {showPasskey ? <PiEyeSlashBold /> : <PiEyeBold />}
                    </button>
                  </div>
                </div>

                <button type="submit" className="login-btn" disabled={loading || checkingChallenge}>
                  {loading ? "Verifying..." : "Verify Passkey"}
                </button>
                <button type="button" className="passkey-back-btn" onClick={cancelPasskey} disabled={loading}>
                  Back to sign in
                </button>
              </form>
            ) : (
              <form className="login-form" onSubmit={handleSubmit}>
                <div className="form-group input-with-icon">
                  <label>Email</label>
                  <div className="input-wrapper">
                    <CiAt className="input-icon" />
                    <input
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="Enter your email"
                      required
                    />
                  </div>
                </div>

                <div className="form-group input-with-icon">
                  <label>Password</label>
                  <div className="input-wrapper">
                    <GoLock className="input-icon" />
                    <input
                      type={showPassword ? "text" : "password"}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="Enter your password"
                      required
                    />
                    <span
                      className="eye-icon"
                      onClick={() => setShowPassword(!showPassword)}
                    >
                      {showPassword ? <PiEyeSlashBold /> : <PiEyeBold />}
                    </span>
                  </div>
                </div>

                <button type="submit" className="login-btn" disabled={loading || pending || checkingChallenge}>
                  {loading ? "Signing In..." : "Sign In"}
                </button>
              </form>
            )}
          </div>
        </div>
      </div>

    </>
  );
};

export default Login;
