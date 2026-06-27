import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import api from "../api/axios";
import { useAuth } from "../context/AuthContext";

function StaffLoginPage() {
  const [employeeId, setEmployeeId] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  const { login } = useAuth();
  const navigate = useNavigate();

  const redirectByRole = (role) => {
    if (role === "admin") return "/admin/dashboard";
    if (role === "officer") return "/officer/dashboard";
    if (role === "department_head") return "/department-head/dashboard";
    return "/";
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setMessage("");

    try {
      setLoading(true);
      const { data } = await api.post("/auth/staff-login", {
        employeeId,
        password
      });

      login(data);
      setMessage(`Welcome ${data.user.name}. Redirecting...`);

      setTimeout(() => {
        navigate(redirectByRole(data.user.role));
      }, 800);
    } catch (err) {
      setError(err.response?.data?.message || "Login failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="page-container">
      <header className="gov-header">
        <div className="container gov-header-inner">
          <div className="gov-brand">
            <h1>Official Staff Login</h1>
            <p>Login for Admins, Officers and Department Heads</p>
          </div>
        </div>
      </header>

      <div className="form-card">
        <h2 className="form-title">Staff Sign In</h2>
        <p className="form-subtitle">
          Use your employee ID and password to access the official dashboard.
        </p>

        <form onSubmit={handleSubmit}>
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
            <label>Password</label>
            <input
              className="form-control"
              type={showPassword ? "text" : "password"}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter password"
            />
            <button
              type="button"
              className="btn btn-outline"
              onClick={() => setShowPassword((prev) => !prev)}
            >
              {showPassword ? "Hide Password" : "Show Password"}
            </button>
          </div>

          <div className="auth-switch" style={{ textAlign: "left", marginBottom: "14px" }}>
            <Link to="/staff-forgot-password">Forgot Password?</Link>
          </div>

          {message && <p className="success-text">{message}</p>}
          {error && <p className="error-text">{error}</p>}

          <button className="btn btn-primary" type="submit" disabled={loading}>
            {loading ? "Please wait..." : "Login"}
          </button>
        </form>

        <div className="auth-switch">
          Citizen user? <a href="/citizen-login">Go to citizen login</a>
        </div>
      </div>
    </div>
  );
}

export default StaffLoginPage;