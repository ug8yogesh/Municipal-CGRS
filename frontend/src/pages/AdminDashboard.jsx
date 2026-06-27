import { useEffect, useMemo, useState } from "react";
import {
  Chart as ChartJS,
  ArcElement,
  Tooltip,
  Legend,
  CategoryScale,
  LinearScale,
  BarElement
} from "chart.js";
import { Pie, Bar } from "react-chartjs-2";
import MainLayout from "../components/layout/MainLayout";
import StatCard from "../components/common/StatCard";
import StatusBadge from "../components/common/StatusBadge";
import api from "../api/axios";

ChartJS.register(
  ArcElement,
  Tooltip,
  Legend,
  CategoryScale,
  LinearScale,
  BarElement
);

function AdminDashboard() {
  const [stats, setStats] = useState({
    totalUsers: 0,
    totalCitizens: 0,
    totalStaff: 0,
    totalComplaints: 0,
    submittedComplaints: 0,
    inProgressComplaints: 0,
    resolvedComplaints: 0
  });

  const [users, setUsers] = useState([]);
  const [complaints, setComplaints] = useState([]);
  const [selectedComplaintId, setSelectedComplaintId] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  const [formData, setFormData] = useState({
    name: "",
    mobile: "",
    password: "",
    role: "officer",
    department: ""
  });

  const [assignData, setAssignData] = useState({
    complaintId: "",
    assignedTo: "",
    department: ""
  });

  const fetchData = async () => {
    try {
      setError("");
      const [statsRes, usersRes, complaintsRes] = await Promise.all([
        api.get("/admin/stats"),
        api.get("/admin/users"),
        api.get("/complaints")
      ]);

      const complaintList = complaintsRes.data.complaints || [];

      setStats(statsRes.data);
      setUsers(usersRes.data.users || []);
      setComplaints(complaintList);

      if (
        selectedComplaintId &&
        !complaintList.some((complaint) => complaint._id === selectedComplaintId)
      ) {
        setSelectedComplaintId("");
      }
    } catch (err) {
      setError(err.response?.data?.message || "Failed to load admin data");
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const citizens = useMemo(
    () => users.filter((user) => user.role === "citizen"),
    [users]
  );

  const staff = useMemo(
    () => users.filter((user) => user.role !== "citizen"),
    [users]
  );

  const officers = useMemo(
    () => staff.filter((user) => user.role === "officer"),
    [staff]
  );

  const selectedComplaint =
    complaints.find((complaint) => complaint._id === selectedComplaintId) || null;

  const roleCounts = useMemo(() => {
    return {
      citizens: users.filter((u) => u.role === "citizen").length,
      admins: users.filter((u) => u.role === "admin").length,
      officers: users.filter((u) => u.role === "officer").length,
      departmentHeads: users.filter((u) => u.role === "department_head").length,
      helpdesk: users.filter((u) => u.role === "helpdesk").length
    };
  }, [users]);

  const statusCounts = useMemo(() => {
    return {
      submitted: complaints.filter((c) => c.status === "Submitted").length,
      assigned: complaints.filter((c) => c.status === "Assigned").length,
      inProgress: complaints.filter((c) => c.status === "In Progress").length,
      escalated: complaints.filter((c) => c.status === "Escalated").length,
      resolved: complaints.filter((c) => c.status === "Resolved").length,
      closed: complaints.filter((c) => c.status === "Closed").length
    };
  }, [complaints]);

  const pieData = {
    labels: ["Submitted", "Assigned", "In Progress", "Escalated", "Resolved", "Closed"],
    datasets: [
      {
        label: "Complaints",
        data: [
          statusCounts.submitted,
          statusCounts.assigned,
          statusCounts.inProgress,
          statusCounts.escalated,
          statusCounts.resolved,
          statusCounts.closed
        ],
        backgroundColor: [
          "#f59e0b",
          "#3b82f6",
          "#06b6d4",
          "#8b5cf6",
          "#22c55e",
          "#64748b"
        ],
        borderColor: [
          "#f59e0b",
          "#3b82f6",
          "#06b6d4",
          "#8b5cf6",
          "#22c55e",
          "#64748b"
        ],
        borderWidth: 1
      }
    ]
  };

  const barData = {
    labels: ["Citizens", "Admins", "Officers", "Department Heads", "Helpdesk"],
    datasets: [
      {
        label: "Users by Role",
        data: [
          roleCounts.citizens,
          roleCounts.admins,
          roleCounts.officers,
          roleCounts.departmentHeads,
          roleCounts.helpdesk
        ],
        backgroundColor: [
          "#0f766e",
          "#0f4c81",
          "#3b82f6",
          "#8b5cf6",
          "#f59e0b"
        ],
        borderColor: [
          "#0f766e",
          "#0f4c81",
          "#3b82f6",
          "#8b5cf6",
          "#f59e0b"
        ],
        borderWidth: 1,
        borderRadius: 6
      }
    ]
  };

  const pieOptions = {
    plugins: {
      legend: {
        position: "bottom"
      }
    }
  };

  const barOptions = {
    plugins: {
      legend: {
        display: false
      }
    },
    responsive: true,
    scales: {
      y: {
        beginAtZero: true,
        ticks: {
          precision: 0
        }
      }
    }
  };

  const handleChange = (e) => {
    setFormData((prev) => ({
      ...prev,
      [e.target.name]: e.target.value
    }));
  };

  const handleCreateStaff = async (e) => {
    e.preventDefault();
    setError("");
    setMessage("");

    try {
      await api.post("/admin/users", formData);
      setMessage("Staff created successfully.");
      setFormData({
        name: "",
        mobile: "",
        password: "",
        role: "officer",
        department: ""
      });
      fetchData();
    } catch (err) {
      setError(err.response?.data?.message || "Failed to create staff");
    }
  };

  const handleAssignChange = (e) => {
    setAssignData((prev) => ({
      ...prev,
      [e.target.name]: e.target.value
    }));
  };

  const handleAssignComplaint = async (e) => {
    e.preventDefault();
    setError("");
    setMessage("");

    try {
      await api.put(`/complaints/${assignData.complaintId}/assign`, {
        assignedTo: assignData.assignedTo || null,
        department: assignData.department
      });

      setMessage("Complaint assigned successfully.");
      setAssignData({
        complaintId: "",
        assignedTo: "",
        department: ""
      });
      fetchData();
    } catch (err) {
      setError(err.response?.data?.message || "Failed to assign complaint");
    }
  };

  const handleDeleteUser = async (userId) => {
    const confirmed = window.confirm("Are you sure you want to remove this staff?");
    if (!confirmed) return;

    try {
      setError("");
      setMessage("");
      await api.delete(`/admin/users/${userId}`);
      setMessage("User removed successfully.");
      fetchData();
    } catch (err) {
      setError(err.response?.data?.message || "Failed to delete user");
    }
  };

  return (
    <MainLayout title="Admin Dashboard">
      <p className="helper-text">
        Manage staff accounts, monitor complaints, and assign complaints to department officers.
      </p>

      <div className="stats-grid" style={{ marginTop: "20px" }}>
        <StatCard title="Total Users" value={stats.totalUsers} />
        <StatCard title="Citizens" value={stats.totalCitizens} />
        <StatCard title="Staff" value={stats.totalStaff} />
        <StatCard title="Total Complaints" value={stats.totalComplaints} />
      </div>

      <div className="stats-grid" style={{ marginTop: "16px" }}>
        <StatCard title="Submitted" value={stats.submittedComplaints} />
        <StatCard title="In Progress" value={stats.inProgressComplaints} />
        <StatCard title="Resolved" value={stats.resolvedComplaints} />
        <StatCard title="Departments" value="5" />
      </div>

      <div className="stats-grid" style={{ marginTop: "20px" }}>
        <div className="table-card" style={{ marginTop: 0 }}>
          <h3 className="section-title">Complaint Status Overview</h3>
          <Pie data={pieData} options={pieOptions} />
        </div>

        <div className="table-card" style={{ marginTop: 0 }}>
          <h3 className="section-title">Users by Role</h3>
          <Bar data={barData} options={barOptions} />
        </div>
      </div>

      <div className="table-card">
        <h3 className="section-title">Create Staff Account</h3>

        <form onSubmit={handleCreateStaff}>
          <div className="form-group">
            <label>Name</label>
            <input
              className="form-control"
              name="name"
              value={formData.name}
              onChange={handleChange}
              placeholder="Enter full name"
            />
          </div>

          <div className="form-group">
            <label>Mobile</label>
            <input
              className="form-control"
              name="mobile"
              value={formData.mobile}
              onChange={(e) =>
                setFormData((prev) => ({
                  ...prev,
                  mobile: e.target.value.replace(/\D/g, "")
                }))
              }
              maxLength="10"
              placeholder="Enter mobile number"
            />
          </div>

          <div className="form-group">
            <label>Password</label>
            <input
              className="form-control"
              type={showPassword ? "text" : "password"}
              name="password"
              value={formData.password}
              onChange={handleChange}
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

          <div className="form-group">
            <label>Role</label>
            <select
              className="form-control"
              name="role"
              value={formData.role}
              onChange={handleChange}
            >
              <option value="officer">Officer</option>
              <option value="department_head">Department Head</option>
              <option value="helpdesk">Help Desk</option>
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

          {message && <p className="success-text">{message}</p>}
          {error && <p className="error-text">{error}</p>}

          <button className="btn btn-primary" type="submit">
            Create Staff
          </button>
        </form>
      </div>

      <div className="table-card">
        <h3 className="section-title">Assign Complaint</h3>

        <form onSubmit={handleAssignComplaint}>
          <div className="form-group">
            <label>Select Complaint</label>
            <select
              className="form-control"
              name="complaintId"
              value={assignData.complaintId}
              onChange={handleAssignChange}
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
            <label>Select Officer</label>
            <select
              className="form-control"
              name="assignedTo"
              value={assignData.assignedTo}
              onChange={handleAssignChange}
            >
              <option value="">Select officer</option>
              {officers.map((officer) => (
                <option key={officer._id} value={officer._id}>
                  {officer.name} - {officer.department}
                </option>
              ))}
            </select>
          </div>

          <div className="form-group">
            <label>Department</label>
            <select
              className="form-control"
              name="department"
              value={assignData.department}
              onChange={handleAssignChange}
            >
              <option value="">Select department</option>
              <option value="Electrical Department">Electrical Department</option>
              <option value="Water Department">Water Department</option>
              <option value="Public Works Department">Public Works Department</option>
              <option value="Sanitation Department">Sanitation Department</option>
              <option value="Revenue Department">Revenue Department</option>
            </select>
          </div>

          <button className="btn btn-primary" type="submit">
            Assign Complaint
          </button>
        </form>
      </div>

      <div className="table-card">
        <h3 className="section-title">Citizens</h3>

        {citizens.length === 0 ? (
          <div className="empty-state">No citizens found.</div>
        ) : (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Mobile</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {citizens.map((user) => (
                  <tr key={user._id}>
                    <td>{user.name}</td>
                    <td>{user.mobile || "-"}</td>
                    <td>{user.isActive ? "Active" : "Inactive"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <div className="table-card">
        <h3 className="section-title">Staff and Officers</h3>

        {staff.length === 0 ? (
          <div className="empty-state">No staff found.</div>
        ) : (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Employee ID</th>
                  <th>Role</th>
                  <th>Department</th>
                  <th>Mobile</th>
                  <th>Status</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {staff.map((user) => (
                  <tr key={user._id}>
                    <td>{user.name}</td>
                    <td>{user.employeeId || "-"}</td>
                    <td>{user.role}</td>
                    <td>{user.department || "-"}</td>
                    <td>{user.mobile || "-"}</td>
                    <td>{user.isActive ? "Active" : "Inactive"}</td>
                    <td>
                      {user.role !== "admin" && (
                        <button
                          className="btn btn-danger"
                          type="button"
                          onClick={() => handleDeleteUser(user._id)}
                        >
                          Remove
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <div className="table-card">
        <h3 className="section-title">All Complaints</h3>

        {complaints.length === 0 ? (
          <div className="empty-state">No complaints found.</div>
        ) : (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Complaint ID</th>
                  <th>Citizen Name</th>
                  <th>Title</th>
                  <th>Department</th>
                  <th>Assigned Officer</th>
                  <th>Status</th>
                  <th>Priority</th>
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
                    <td>{complaint.assignedTo?.name || "-"}</td>
                    <td>
                      <StatusBadge status={complaint.status} />
                    </td>
                    <td>{complaint.priority}</td>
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
              <strong>Assigned Officer:</strong> {selectedComplaint.assignedTo?.name || "-"}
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

          {selectedComplaint.feedback?.rating && (
            <div style={{ marginTop: "18px" }}>
              <h4 style={{ marginBottom: "10px" }}>Citizen Feedback</h4>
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
          )}
        </div>
      )}
    </MainLayout>
  );
}

export default AdminDashboard;