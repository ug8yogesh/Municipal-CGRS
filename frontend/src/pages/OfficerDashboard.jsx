import { useEffect, useMemo, useState } from "react";
import MainLayout from "../components/layout/MainLayout";
import StatCard from "../components/common/StatCard";
import StatusBadge from "../components/common/StatusBadge";
import api from "../api/axios";
import ChangePasswordCard from "../components/common/ChangePasswordCard";

function OfficerDashboard() {
  const [complaints, setComplaints] = useState([]);
  const [heads, setHeads] = useState([]);
  const [selectedComplaintId, setSelectedComplaintId] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const [remarkData, setRemarkData] = useState({
    complaintId: "",
    text: ""
  });

  const [statusData, setStatusData] = useState({
    complaintId: "",
    status: "In Progress",
    resolutionNote: ""
  });

  const [escalateData, setEscalateData] = useState({
    complaintId: "",
    escalatedTo: "",
    escalatedReason: ""
  });

  const fetchData = async () => {
    try {
      setError("");
      const [complaintsRes, usersRes] = await Promise.all([
        api.get("/complaints"),
        api.get("/auth/staff-directory")
      ]);

      const allUsers = usersRes.data.users || [];
      const complaintList = complaintsRes.data.complaints || [];

      setComplaints(complaintList);
      setHeads(allUsers.filter((u) => u.role === "department_head"));

      if (
        selectedComplaintId &&
        !complaintList.some((complaint) => complaint._id === selectedComplaintId)
      ) {
        setSelectedComplaintId("");
      }
    } catch (err) {
      setError(err.response?.data?.message || "Failed to load officer data");
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const stats = useMemo(() => {
    return {
      total: complaints.length,
      assigned: complaints.filter((c) => c.status === "Assigned").length,
      inProgress: complaints.filter((c) => c.status === "In Progress").length,
      escalated: complaints.filter((c) => c.status === "Escalated").length
    };
  }, [complaints]);

  const selectedComplaint =
    complaints.find((complaint) => complaint._id === selectedComplaintId) || null;

  const handleRemarkChange = (e) => {
    setRemarkData((prev) => ({
      ...prev,
      [e.target.name]: e.target.value
    }));
  };

  const handleStatusChange = (e) => {
    setStatusData((prev) => ({
      ...prev,
      [e.target.name]: e.target.value
    }));
  };

  const handleEscalateChange = (e) => {
    setEscalateData((prev) => ({
      ...prev,
      [e.target.name]: e.target.value
    }));
  };

  const handleAddRemark = async (e) => {
    e.preventDefault();
    setError("");
    setMessage("");

    try {
      await api.put(`/complaints/${remarkData.complaintId}/remark`, {
        text: remarkData.text
      });

      setMessage("Remark added successfully.");
      setRemarkData({
        complaintId: "",
        text: ""
      });
      fetchData();
    } catch (err) {
      setError(err.response?.data?.message || "Failed to add remark");
    }
  };

  const handleUpdateStatus = async (e) => {
    e.preventDefault();
    setError("");
    setMessage("");

    try {
      await api.put(`/complaints/${statusData.complaintId}/status`, {
        status: statusData.status,
        resolutionNote: statusData.resolutionNote
      });

      setMessage("Complaint status updated successfully.");
      setStatusData({
        complaintId: "",
        status: "In Progress",
        resolutionNote: ""
      });
      fetchData();
    } catch (err) {
      setError(err.response?.data?.message || "Failed to update status");
    }
  };

  const handleEscalate = async (e) => {
    e.preventDefault();
    setError("");
    setMessage("");

    try {
      await api.put(`/complaints/${escalateData.complaintId}/escalate`, {
        escalatedTo: escalateData.escalatedTo,
        escalatedReason: escalateData.escalatedReason
      });

      setMessage("Complaint escalated successfully.");
      setEscalateData({
        complaintId: "",
        escalatedTo: "",
        escalatedReason: ""
      });
      fetchData();
    } catch (err) {
      setError(err.response?.data?.message || "Failed to escalate complaint");
    }
  };

  return (
    <MainLayout title="Officer Dashboard">
      <p className="helper-text">
        View assigned complaints, update status, add remarks, and escalate when needed.
      </p>

      <div className="stats-grid" style={{ marginTop: "20px" }}>
        <StatCard title="Total Complaints" value={stats.total} />
        <StatCard title="Assigned" value={stats.assigned} />
        <StatCard title="In Progress" value={stats.inProgress} />
        <StatCard title="Escalated" value={stats.escalated} />
      </div>

      <div className="table-card">
        <h3 className="section-title">Assigned / Department Complaints</h3>

        {complaints.length === 0 ? (
          <div className="empty-state">No complaints found.</div>
        ) : (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Complaint ID</th>
                  <th>Citizen</th>
                  <th>Title</th>
                  <th>Department</th>
                  <th>Status</th>
                  <th>Priority</th>
                  <th>Assigned To</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {complaints.map((complaint) => (
                  <tr key={complaint._id}>
                    <td>{complaint.complaintId}</td>
                    <td>{complaint.citizen?.name || "-"}</td>
                    <td>{complaint.title}</td>
                    <td>{complaint.department}</td>
                    <td>
                      <StatusBadge status={complaint.status} />
                    </td>
                    <td>{complaint.priority}</td>
                    <td>{complaint.assignedTo?.name || "-"}</td>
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
              <strong>Citizen Name:</strong> {selectedComplaint.citizen?.name || "-"}
            </div>
            <div className="info-item">
              <strong>Citizen Mobile:</strong> {selectedComplaint.citizen?.mobile || "-"}
            </div>
            <div className="info-item">
              <strong>Title:</strong> {selectedComplaint.title}
            </div>
            <div className="info-item">
              <strong>Description:</strong> {selectedComplaint.description}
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
                      <strong>{remark.addedBy?.name || "User"}</strong> ({remark.role})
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
        </div>
      )}

      <div className="table-card">
        <h3 className="section-title">Add Remark</h3>

        <form onSubmit={handleAddRemark}>
          <div className="form-group">
            <label>Select Complaint</label>
            <select
              className="form-control"
              name="complaintId"
              value={remarkData.complaintId}
              onChange={handleRemarkChange}
            >
              <option value="">Select complaint</option>
              {complaints.map((complaint) => (
                <option key={complaint._id} value={complaint._id}>
                  {complaint.complaintId} - {complaint.title}
                </option>
              ))}
            </select>
          </div>

          <div className="form-group">
            <label>Remark</label>
            <textarea
              className="form-control"
              name="text"
              rows="3"
              value={remarkData.text}
              onChange={handleRemarkChange}
              placeholder="Enter remark"
            />
          </div>

          {message && <p className="success-text">{message}</p>}
          {error && <p className="error-text">{error}</p>}

          <button className="btn btn-primary" type="submit">
            Add Remark
          </button>
        </form>
      </div>

      <div className="table-card">
        <h3 className="section-title">Update Complaint Status</h3>

        <form onSubmit={handleUpdateStatus}>
          <div className="form-group">
            <label>Select Complaint</label>
            <select
              className="form-control"
              name="complaintId"
              value={statusData.complaintId}
              onChange={handleStatusChange}
            >
              <option value="">Select complaint</option>
              {complaints.map((complaint) => (
                <option key={complaint._id} value={complaint._id}>
                  {complaint.complaintId} - {complaint.title}
                </option>
              ))}
            </select>
          </div>

          <div className="form-group">
            <label>Status</label>
            <select
              className="form-control"
              name="status"
              value={statusData.status}
              onChange={handleStatusChange}
            >
              <option value="Assigned">Assigned</option>
              <option value="In Progress">In Progress</option>
              <option value="Resolved">Resolved</option>
            </select>
          </div>

          <div className="form-group">
            <label>Resolution Note</label>
            <textarea
              className="form-control"
              name="resolutionNote"
              rows="3"
              value={statusData.resolutionNote}
              onChange={handleStatusChange}
              placeholder="Enter resolution note if resolving complaint"
            />
          </div>

          <button className="btn btn-primary" type="submit">
            Update Status
          </button>
        </form>
      </div>

      <div className="table-card">
        <h3 className="section-title">Escalate Complaint</h3>

        <form onSubmit={handleEscalate}>
          <div className="form-group">
            <label>Select Complaint</label>
            <select
              className="form-control"
              name="complaintId"
              value={escalateData.complaintId}
              onChange={handleEscalateChange}
            >
              <option value="">Select complaint</option>
              {complaints.map((complaint) => (
                <option key={complaint._id} value={complaint._id}>
                  {complaint.complaintId} - {complaint.title}
                </option>
              ))}
            </select>
          </div>

          <div className="form-group">
            <label>Department Head</label>
            <select
              className="form-control"
              name="escalatedTo"
              value={escalateData.escalatedTo}
              onChange={handleEscalateChange}
            >
              <option value="">Select department head</option>
              {heads.map((head) => (
                <option key={head._id} value={head._id}>
                  {head.name} - {head.department}
                </option>
              ))}
            </select>
          </div>

          <div className="form-group">
            <label>Escalation Reason</label>
            <textarea
              className="form-control"
              name="escalatedReason"
              rows="3"
              value={escalateData.escalatedReason}
              onChange={handleEscalateChange}
              placeholder="Enter escalation reason"
            />
          </div>

          <button className="btn btn-secondary" type="submit">
            Escalate Complaint
          </button>
        </form>
      </div>
      <ChangePasswordCard />
    </MainLayout>
  );
}

export default OfficerDashboard;