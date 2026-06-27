import { useState } from "react";
import { Link } from "react-router-dom";
import api from "../api/axios";

function StaffForgotPasswordPage() {
  const [employeeId, setEmployeeId] = useState("");
  const [mobile, setMobile] = useState("");
  const [otp, setOtp] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [otpSent, setOtpSent] = useState(false);
  const [demoOtp, setDemoOtp] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSendOtp = async (e) => {
    e.preventDefault();
    setError("");
    setMessage("");
    setDemoOtp("");

    try {
      setLoading(true);
      const { data } = await api.post("/auth/staff-forgot-password/send-otp", {
        employeeId,
        mobile
      });

      setOtpSent(true);
      setMessage("Reset OTP sent successfully.");
      if (data.otp) {
        setDemoOtp(data.otp);
      }
    } catch (err) {
      setError(err.response?.data?.message || "Failed to send reset OTP");
    } finally {
      setLoading(false);
    }
  };

  const handleResetPassword = async (e) => {
    e.preventDefault();
    setError("");
    setMessage("");

    try {
      setLoading(true);
      const { data } = await api.put("/auth/staff-forgot-password/reset", {
        employeeId,
        mobile,
        otp,
        newPassword
      });

      setMessage(data.message);
      setOtp("");
      setNewPassword("");
      setDemoOtp("");
    } catch (err) {
      setError(err.response?.data?.message || "Failed to reset password");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="page-container">
      <header className="gov-header">
        <div className="container gov-header-inner">
          <div className="gov-brand">
            <h1>Staff Forgot Password</h1>
            <p>Reset your password using employee ID, mobile number and OTP</p>
          </div>
        </div>
      </header>

      <div className="form-card">
        <h2 className="form-title">Reset Staff Password</h2>
        <p className="form-subtitle">
          Enter your employee ID and registered mobile number to receive OTP.
        </p>

        <form onSubmit={otpSent ? handleResetPassword : handleSendOtp}>
          <div className="form-group">
            <label>Employee ID</label>
            <input
              className="form-control"
              type="text"
              value={employeeId}
              onChange={(e) => setEmployeeId(e.target.value)}
              placeholder="Enter employee ID"
            />
          </div>

          <div className="form-group">
            <label>Registered Mobile Number</label>
            <input
              className="form-control"
              type="text"
              maxLength="10"
              value={mobile}
              onChange={(e) => setMobile(e.target.value.replace(/\D/g, ""))}
              placeholder="Enter mobile number"
            />
          </div>

          {otpSent && (
            <>
              <div className="form-group">
                <label>OTP</label>
                <input
                  className="form-control"
                  type="text"
                  maxLength="6"
                  value={otp}
                  onChange={(e) => setOtp(e.target.value.replace(/\D/g, ""))}
                  placeholder="Enter OTP"
                />
              </div>

              <div className="form-group">
                <label>New Password</label>
                <input
                  className="form-control"
                  type={showPassword ? "text" : "password"}
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder="Enter new password"
                />
                <button
                  type="button"
                  className="btn btn-outline"
                  onClick={() => setShowPassword((prev) => !prev)}
                >
                  {showPassword ? "Hide Password" : "Show Password"}
                </button>
              </div>

              <p className="helper-text">
                Password must be at least 8 characters and include uppercase, lowercase,
                number and special character.
              </p>
            </>
          )}

          {message && <p className="success-text">{message}</p>}
          {error && <p className="error-text">{error}</p>}

          {demoOtp && (
            <div className="otp-box">
              <span>Demo OTP:</span> <strong>{demoOtp}</strong>
            </div>
          )}

          <button className="btn btn-primary" type="submit" disabled={loading}>
            {loading
              ? "Please wait..."
              : otpSent
              ? "Reset Password"
              : "Send Reset OTP"}
          </button>
        </form>

        <div className="auth-switch">
          <Link to="/staff-login">Back to staff login</Link>
        </div>
      </div>
    </div>
  );
}

export default StaffForgotPasswordPage;