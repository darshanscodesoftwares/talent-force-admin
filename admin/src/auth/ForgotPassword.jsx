import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import "./Login.css";
import "./ForgotPassword.css";
import { CiAt } from "react-icons/ci";
import { GoLock } from "react-icons/go";
import { PiEyeBold, PiEyeSlashBold } from "react-icons/pi";
import { ToastContainer, toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import adminLogo from "../assets/adminlogo.png";
import { useForgotPassword } from "../UseContexts/AuthUseContext/ForgotPasswordContext";

const STEPS = ["identity", "reset"];
const MIN_PASSWORD_LENGTH = 8;

const ForgotPassword = () => {
  const navigate = useNavigate();
  const {
    loading,
    verifyIdentity,
    resetPassword,
  } = useForgotPassword();
  const [step, setStep] = useState("identity");
  const [email, setEmail] = useState("");
  const [name, setName] = useState("");
  const [passkey, setPasskey] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");

  const stepIndex = STEPS.indexOf(step);

  const handleIdentitySubmit = async (e) => {
    e.preventDefault();
    setError("");
    const result = await verifyIdentity(email, name, passkey);
    if (!result.ok) {
      setError(result.message);
      return;
    }
    setStep("reset");
  };

  const handleResetSubmit = async (e) => {
    e.preventDefault();
    setError("");
    if (newPassword.length < MIN_PASSWORD_LENGTH) {
      setError(`Password must be at least ${MIN_PASSWORD_LENGTH} characters.`);
      return;
    }
    if (newPassword !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }
    const result = await resetPassword(
      email,
      name,
      passkey,
      newPassword,
      confirmPassword
    );
    if (!result.ok) {
      setError(result.message);
      return;
    }
    toast.success("Password updated. Please sign in.", {
      position: "top-right",
      autoClose: 1500,
    });
    setTimeout(() => navigate("/"), 1500);
  };

  return (
    <>
      <div className="login-container">
        <div className="greet-card">
          <img src={adminLogo} alt="TalentForce Logo" className="login-logo" />

          <div className="login-title-wrap">
            <h2 className="login1">Forgot Password</h2>
            <h2 className="login2">
              {step === "identity" && "Enter your admin email, name, and passkey"}
              {step === "reset" && "Create a new password"}
            </h2>
          </div>

          <div className="login-card">
            <div
              className="fp-steps"
              aria-label={`Step ${stepIndex + 1} of ${STEPS.length}`}
            >
              {STEPS.map((s, i) => (
                <span
                  key={s}
                  className={`fp-step-dot${i <= stepIndex ? " active" : ""}`}
                />
              ))}
            </div>

            {step === "identity" && (
              <form className="login-form" onSubmit={handleIdentitySubmit}>
                <div className="form-group input-with-icon">
                  <label>Email</label>
                  <div className="input-wrapper">
                    <CiAt className="input-icon" />
                    <input
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="Enter your email"
                      autoComplete="username"
                      required
                    />
                  </div>
                </div>

                <div className="form-group">
                  <label>Name</label>
                  <div className="input-wrapper">
                    <input
                      type="text"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Enter your name"
                      required
                    />
                  </div>
                </div>

                <div className="form-group">
                  <label>Passkey</label>
                  <div className="input-wrapper">
                    <input
                      type="password"
                      value={passkey}
                      onChange={(e) => setPasskey(e.target.value)}
                      placeholder="Enter your passkey"
                      required
                    />
                  </div>
                </div>

                {error && <p className="fp-error">{error}</p>}

                <button type="submit" className="login-btn" disabled={loading}>
                  {loading ? "Please wait..." : "Continue"}
                </button>
              </form>
            )}

            {step === "reset" && (
              <form className="login-form" onSubmit={handleResetSubmit}>
                <div className="form-group input-with-icon">
                  <label>New password</label>
                  <div className="input-wrapper">
                    <GoLock className="input-icon" />
                    <input
                      type={showPassword ? "text" : "password"}
                      value={newPassword}
                      onChange={(e) => setNewPassword(e.target.value)}
                      placeholder="Enter a new password"
                      autoComplete="new-password"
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

                <div className="form-group input-with-icon">
                  <label>Confirm password</label>
                  <div className="input-wrapper">
                    <GoLock className="input-icon" />
                    <input
                      type={showPassword ? "text" : "password"}
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      placeholder="Re-enter the new password"
                      autoComplete="new-password"
                      required
                    />
                  </div>
                </div>

                {error && <p className="fp-error">{error}</p>}

                <button type="submit" className="login-btn" disabled={loading}>
                  {loading ? "Resetting..." : "Reset Password"}
                </button>
              </form>
            )}
          </div>

          <div className="fp-actions" style={{ width: 350 }}>
            <Link to="/" className="forgot-link">
              Back to sign in
            </Link>
          </div>
        </div>
      </div>

      {/* Toastify container */}
      <ToastContainer />
    </>
  );
};

export default ForgotPassword;
