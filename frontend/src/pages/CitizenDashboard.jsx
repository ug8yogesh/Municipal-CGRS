import { useEffect, useMemo, useState } from "react";
import MainLayout from "../components/layout/MainLayout";
import StatCard from "../components/common/StatCard";
import StatusBadge from "../components/common/StatusBadge";
import api from "../api/axios";

function CitizenDashboard() {
  const [complaints, setComplaints] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [selectedComplaintId, setSelectedComplaintId] = useState("");

  const [formData, setFormData] = useState({
    title: "",
    description: "",
    category: "",
    department: "",
    priority: "Medium",
    location: ""
  });

  const [feedbackData, setFeedbackData] = useState({
    rating: "5",
    comment: ""
  });

  const fetchComplaints = async () => {
    try {
      setLoading(true);
      setError("");
      const { data } = await api.get("/complaints");
      const complaintList = data.complaints || [];
      setComplaints(complaintList);

      if (
        selectedComplaintId &&
        !complaintList.some((complaint) => complaint._id === selectedComplaintId)
      ) {
        setSelectedComplaintId("");
      }
    } catch (err) {
      setError(err.response?.data?.message || "Failed to load complaints");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchComplaints();
  }, []);

  const stats = useMemo(() => {
    return {
      total: complaints.length,
      submitted: complaints.filter((c) => c.status === "Submitted").length,
      inProgress: complaints.filter((c) =>
        ["Assigned", "In Progress", "Escalated"].includes(c.status)
      ).length,
      resolved: complaints.filter((c) => c.status === "Resolved").length
    };
  }, [complaints]);

  const selectedComplaint =
    complaints.find((complaint) => complaint._id === selectedComplaintId) || null;

  const handleChange = (e) => {
    setFormData((prev) => ({
      ...prev,
      [e.target.name]: e.target.value
    }));
  };

  const handleFeedbackChange = (e) => {
    setFeedbackData((prev) => ({
      ...prev,
      [e.target.name]: e.target.value
    }));
  };

  const handleSubmitComplaint = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    try {
      await api.post("/complaints", formData);

      setSuccess("Complaint registered successfully.");
      setFormData({
        title: "",
        description: "",
        category: "",
        department: "",
        priority: "Medium",
        location: ""
      });

      fetchComplaints();
    } catch (err) {
      setError(err.response?.data?.message || "Failed to register complaint");
    }
  };

  const handleSubmitFeedback = async (e) => {
    e.preventDefault();
    if (!selectedComplaint) return;

    setError("");
    setSuccess("");

    try {
      await api.put(`/complaints/${selectedComplaint._id}/feedback`, {
        rating: Number(feedbackData.rating),
        comment: feedbackData.comment
      });

      setSuccess("Feedback submitted successfully.");
      setFeedbackData({
        rating: "5",
        comment: ""
      });

      fetchComplaints();
    } catch (err) {
      setError(err.response?.data?.message || "Failed to submit feedback");
    }
  };

  return (
    <MainLayout title="Citizen Dashboard">
      <p className="helper-text">
        View your registered complaints, track current status, and submit new complaints.
      </p>

      <div className="stats-grid" style={{ marginTop: "20px" }}>
        <StatCard title="Total Complaints" value={stats.total} />
        <StatCard title="Submitted" value={stats.submitted} />
        <StatCard title="In Progress" value={stats.inProgress} />
        <StatCard title="Resolved" value={stats.resolved} />
      </div>

      <div className="table-card">
        <h3 className="section-title">Register New Complaint</h3>

        <form onSubmit={handleSubmitComplaint}>
          <div className="form-group">
            <label>Complaint Title</label>
            <input
              className="form-control"
              type="text"
              name="title"
              value={formData.title}
              onChange={handleChange}
              placeholder="Enter complaint title"
            />
          </div>

          <div className="form-group">
            <label>Description</label>
            <textarea
              className="form-control"
              name="description"
              rows="4"
              value={formData.description}
              onChange={handleChange}
              placeholder="Describe the issue clearly"
            />
          </div>

          <div className="form-group">
            <label>Category</label>
            <select
              className="form-control"
              name="category"
              value={formData.category}
              onChange={handleChange}
            >
              <option value="">Select category</option>
              <option value="Electricity">Electricity</option>
              <option value="Water Supply">Water Supply</option>
              <option value="Road Maintenance">Road Maintenance</option>
              <option value="Drainage">Drainage</option>
              <option value="Sanitation">Sanitation</option>
              <option value="Street Lights">Street Lights</option>
              <option value="Garbage">Garbage</option>
              <option value="Other">Other</option>
            </select>
          </div>

          <div className="form-group">
            <label>Department</label>
            <select
              className="form-control"
              name="department"
              value={formData.department}
              onChange={handleChange}
            >
              <option value="">Select department</option>
              <option value="Electrical Department">Electrical Department</option>
              <option value="Water Department">Water Department</option>
              <option value="Public Works Department">Public Works Department</option>
              <option value="Sanitation Department">Sanitation Department</option>
              <option value="Revenue Department">Revenue Department</option>
            </select>
          </div>

          <div className="form-group">
            <label>Priority</label>
            <select
              className="form-control"
              name="priority"
              value={formData.priority}
              onChange={handleChange}
            >
              <option value="Low">Low</option>
              <option value="Medium">Medium</option>
              <option value="High">High</option>
              <option value="Critical">Critical</option>
            </select>
          </div>

          <div className="form-group">
            <label>Location</label>
            <input
              className="form-control"
              type="text"
              name="location"
              value={formData.location}
              onChange={handleChange}
              placeholder="Enter complaint location"
            />
          </div>

          {success && <p className="success-text">{success}</p>}
          {error && <p className="error-text">{error}</p>}

          <button className="btn btn-primary" type="submit">
            Submit Complaint
          </button>
        </form>
      </div>

      <div className="table-card">
        <h3 className="section-title">My Complaints</h3>

        {loading ? (
          <p className="helper-text">Loading complaints...</p>
        ) : complaints.length === 0 ? (
          <div className="empty-state">No complaints found.</div>
        ) : (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Complaint ID</th>
                  <th>Title</th>
                  <th>Department</th>
                  <th>Status</th>
                  <th>Priority</th>
                  <th>Created At</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {complaints.map((complaint) => (
                  <tr key={complaint._id}>
                    <td>{complaint.complaintId}</td>
                    <td>{complaint.title}</td>
                    <td>{complaint.department}</td>
                    <td>
                      <StatusBadge status={complaint.status} />
                    </td>
                    <td>{complaint.priority}</td>
                    <td>{new Date(complaint.createdAt).toLocaleDateString()}</td>
                    <td>
                      <button
                        className="btn btn-outline"
                        type="button"
                        onClick={() =>
                          setSelectedComplaintId((prev) =>
                            prev === complaint._id ? "" : complaint._id
                          )
                        }
                      >
                        {selectedComplaintId === complaint._id
                          ? "Hide Details"
                          : "View Details"}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {selectedComplaint && (
        <div className="table-card">
          <h3 className="section-title">Complaint Details</h3>

          <div className="info-list">
            <div className="info-item">
              <strong>Complaint ID:</strong> {selectedComplaint.complaintId}
            </div>
            <div className="info-item">
              <strong>Title:</strong> {selectedComplaint.title}
            </div>
            <div className="info-item">
              <strong>Description:</strong> {selectedComplaint.description}
            </div>
            <div className="info-item">
              <strong>Category:</strong> {selectedComplaint.category}
            </div>
            <div className="info-item">
              <strong>Department:</strong> {selectedComplaint.department}
            </div>
            <div className="info-item">
              <strong>Status:</strong> {selectedComplaint.status}
            </div>
            <div className="info-item">
              <strong>Priority:</strong> {selectedComplaint.priority}
            </div>
            <div className="info-item">
              <strong>Location:</strong> {selectedComplaint.location || "-"}
            </div>
            <div className="info-item">
              <strong>Assigned Officer:</strong> {selectedComplaint.assignedTo?.name || "Not assigned yet"}
            </div>
            <div className="info-item">
              <strong>Escalated To:</strong> {selectedComplaint.escalatedTo?.name || "Not escalated"}
            </div>
            <div className="info-item">
              <strong>Created At:</strong>{" "}
              {selectedComplaint.createdAt
                ? new Date(selectedComplaint.createdAt).toLocaleString()
                : "-"}
            </div>
            <div className="info-item">
              <strong>Assigned At:</strong>{" "}
              {selectedComplaint.assignedAt
                ? new Date(selectedComplaint.assignedAt).toLocaleString()
                : "Not assigned yet"}
            </div>
            <div className="info-item">
              <strong>Last Status Updated At:</strong>{" "}
              {selectedComplaint.statusUpdatedAt
                ? new Date(selectedComplaint.statusUpdatedAt).toLocaleString()
                : "No status update yet"}
            </div>
            <div className="info-item">
              <strong>Last Modified At:</strong>{" "}
              {selectedComplaint.updatedAt
                ? new Date(selectedComplaint.updatedAt).toLocaleString()
                : "-"}
            </div>
            <div className="info-item">
              <strong>Resolution Note:</strong>{" "}
              {selectedComplaint.resolutionNote || "No resolution note yet"}
            </div>
            <div className="info-item">
              <strong>Escalation Reason:</strong>{" "}
              {selectedComplaint.escalatedReason || "Not escalated"}
            </div>
          </div>

          <div style={{ marginTop: "18px" }}>
            <h4 style={{ marginBottom: "10px" }}>Remarks History</h4>
            {selectedComplaint.remarks?.length > 0 ? (
              <div className="info-list">
                {selectedComplaint.remarks.map((remark) => (
                  <div className="info-item" key={remark._id}>
                    <div>
                      <strong>{remark.addedBy?.name || "User"}</strong>{" "}
                      ({remark.role})
                    </div>
                    <div style={{ marginTop: "6px" }}>{remark.text}</div>
                    <div className="helper-text" style={{ marginTop: "6px" }}>
                      {new Date(remark.createdAt).toLocaleString()}
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="helper-text">No remarks available.</p>
            )}
          </div>

          {selectedComplaint.feedback?.rating ? (
            <div style={{ marginTop: "18px" }}>
              <h4 style={{ marginBottom: "10px" }}>My Feedback</h4>
              <div className="info-list">
                <div className="info-item">
                  <strong>Rating:</strong> {selectedComplaint.feedback.rating} / 5
                </div>
                <div className="info-item">
                  <strong>Comment:</strong>{" "}
                  {selectedComplaint.feedback.comment || "No feedback comment"}
                </div>
                <div className="info-item">
                  <strong>Given At:</strong>{" "}
                  {selectedComplaint.feedback.givenAt
                    ? new Date(selectedComplaint.feedback.givenAt).toLocaleString()
                    : "-"}
                </div>
              </div>
            </div>
          ) : selectedComplaint.status === "Resolved" ? (
            <div className="table-card" style={{ marginTop: "18px", padding: 0, border: "none", boxShadow: "none" }}>
              <h4 style={{ marginBottom: "10px" }}>Submit Feedback</h4>

              <form onSubmit={handleSubmitFeedback}>
                <div className="form-group">
                  <label>Rating</label>
                  <select
                    className="form-control"
                    name="rating"
                    value={feedbackData.rating}
                    onChange={handleFeedbackChange}
                  >
                    <option value="5">5 - Excellent</option>
                    <option value="4">4 - Good</option>
                    <option value="3">3 - Average</option>
                    <option value="2">2 - Poor</option>
                    <option value="1">1 - Very Poor</option>
                  </select>
                </div>

                <div className="form-group">
                  <label>Comment</label>
                  <textarea
                    className="form-control"
                    name="comment"
                    rows="3"
                    value={feedbackData.comment}
                    onChange={handleFeedbackChange}
                    placeholder="Share your feedback"
                  />
                </div>

                <button className="btn btn-secondary" type="submit">
                  Submit Feedback
                </button>
              </form>
            </div>
          ) : null}
        </div>
      )}
    </MainLayout>
  );
}

export default CitizenDashboard;