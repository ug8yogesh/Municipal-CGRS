import { useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../api/axios";
import { useAuth } from "../context/AuthContext";

function CitizenLoginPage() {
  const [mobile, setMobile] = useState("");
  const [otp, setOtp] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [otpSent, setOtpSent] = useState(false);
  const [loading, setLoading] = useState(false);
  const [demoOtp, setDemoOtp] = useState("");

  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSendOtp = async (e) => {
    e.preventDefault();
    setError("");
    setMessage("");
    setDemoOtp("");

    try {
      setLoading(true);
      const { data } = await api.post("/auth/send-otp", { mobile });

      setMessage("OTP sent successfully.");
      if (data.otp) {
        setDemoOtp(data.otp);
      }
      setOtpSent(true);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to send OTP");
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyOtp = async (e) => {
    e.preventDefault();
    setError("");
    setMessage("");

    try {
      setLoading(true);
      const { data } = await api.post("/auth/verify-otp", { mobile, otp });

      login(data);
      setMessage("Login successful. Redirecting to dashboard...");
      setTimeout(() => {
        navigate("/citizen/dashboard");
      }, 800);
    } catch (err) {
      setError(err.response?.data?.message || "OTP verification failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="page-container">
      <header className="gov-header">
        <div className="container gov-header-inner">
          <div className="gov-brand">
            <h1>Citizen OTP Login</h1>
            <p>Secure login using mobile number</p>
          </div>
        </div>
      </header>

      <div className="form-card">
        <h2 className="form-title">Citizen Sign In</h2>
        <p className="form-subtitle">
          Enter your mobile number to receive OTP and access your complaint dashboard.
        </p>

        <form onSubmit={otpSent ? handleVerifyOtp : handleSendOtp}>
          <div className="form-group">
            <label>Mobile Number</label>
            <input
              className="form-control"
              type="text"
              maxLength="10"
              value={mobile}
              onChange={(e) => setMobile(e.target.value.replace(/\D/g, ""))}
              placeholder="Enter 10-digit mobile number"
            />
          </div>

          {otpSent && (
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
          )}

          {message && <p className="success-text">{message}</p>}
          {error && <p className="error-text">{error}</p>}

          {demoOtp && (
            <div className="otp-box">
              <span>Demo OTP:</span> <strong>{demoOtp}</strong>
            </div>
          )}

          <button className="btn btn-primary" type="submit" disabled={loading}>
            {loading ? "Please wait..." : otpSent ? "Verify OTP" : "Send OTP"}
          </button>
        </form>

        <div className="auth-switch">
          Official staff? <a href="/staff-login">Go to staff login</a>
        </div>
      </div>
    </div>
  );
}

export default CitizenLoginPage;