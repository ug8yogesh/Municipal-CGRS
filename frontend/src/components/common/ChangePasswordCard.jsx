import { useState } from "react";
import api from "../../api/axios";

function ChangePasswordCard() {
  const [formData, setFormData] = useState({
    currentPassword: "",
    newPassword: ""
  });
  const [showCurrent, setShowCurrent] = useState(false);
  const [showNew, setShowNew] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const handleChange = (e) => {
    setFormData((prev) => ({
      ...prev,
      [e.target.name]: e.target.value
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage("");
    setError("");

    try {
      const { data } = await api.put("/auth/change-password", formData);
      setMessage(data.message);
      setFormData({
        currentPassword: "",
        newPassword: ""
      });
    } catch (err) {
      setError(err.response?.data?.message || "Failed to change password");
    }
  };

  return (
    <div className="table-card">
      <h3 className="section-title">Change Password</h3>

      <form onSubmit={handleSubmit}>
        <div className="form-group">
          <label>Current Password</label>
          <input
            className="form-control"
            type={showCurrent ? "text" : "password"}
            name="currentPassword"
            value={formData.currentPassword}
            onChange={handleChange}
            placeholder="Enter current password"
          />
          <button
            type="button"
            className="btn btn-outline"
            onClick={() => setShowCurrent((prev) => !prev)}
          >
            {showCurrent ? "Hide Password" : "Show Password"}
          </button>
        </div>

        <div className="form-group">
          <label>New Password</label>
          <input
            className="form-control"
            type={showNew ? "text" : "password"}
            name="newPassword"
            value={formData.newPassword}
            onChange={handleChange}
            placeholder="Enter new password"
          />
          <button
            type="button"
            className="btn btn-outline"
            onClick={() => setShowNew((prev) => !prev)}
          >
            {showNew ? "Hide Password" : "Show Password"}
          </button>
        </div>

        <p className="helper-text">
          New password must be at least 8 characters and include uppercase, lowercase,
          number and special character.
        </p>

        {message && <p className="success-text">{message}</p>}
        {error && <p className="error-text">{error}</p>}

        <button className="btn btn-primary" type="submit">
          Change Password
        </button>
      </form>
    </div>
  );
}

export default ChangePasswordCard;