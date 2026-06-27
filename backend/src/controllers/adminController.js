import User from "../models/User.js";
import Complaint from "../models/Complaint.js";
import generateEmployeeId from "../utils/generateEmployeeId.js";

export const createStaff = async (req, res) => {
  try {
    const { name, mobile, password, role, department } = req.body;

    if (!name || !mobile || !password || !role || !department) {
      return res.status(400).json({
        message: "Name, mobile, password, role and department are required"
      });
    }

    // Password validation
    const passwordRegex =
      /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&#^()_\-+=])[A-Za-z\d@$!%*?&#^()_\-+=]{8,}$/;

    if (!passwordRegex.test(password)) {
      return res.status(400).json({
        message:
          "Password must be at least 8 characters and include uppercase, lowercase, number and special character"
      });
    }

    const generatedEmployeeId = await generateEmployeeId(department, role);

    const existingUser = await User.findOne({
      $or: [{ mobile }, { employeeId: generatedEmployeeId }]
    });

    if (existingUser) {
      return res.status(400).json({ message: "User already exists" });
    }

    const user = await User.create({
      name,
      mobile,
      employeeId: generatedEmployeeId,
      password,
      role,
      department,
      isActive: true
    });

    const safeUser = await User.findById(user._id).select("-password -otp -otpExpiresAt");

    res.status(201).json({
      message: "Staff created successfully",
      user: safeUser
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const getAllUsers = async (req, res) => {
  try {
    const users = await User.find()
      .select("-password -otp -otpExpiresAt")
      .sort({ createdAt: -1 });

    res.json({
      count: users.length,
      users
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const getAdminStats = async (req, res) => {
  try {
    const totalUsers = await User.countDocuments();
    const totalCitizens = await User.countDocuments({ role: "citizen" });
    const totalStaff = await User.countDocuments({
      role: { $in: ["admin", "helpdesk", "officer", "department_head"] }
    });

    const totalComplaints = await Complaint.countDocuments();
    const submittedComplaints = await Complaint.countDocuments({ status: "Submitted" });
    const inProgressComplaints = await Complaint.countDocuments({
      status: { $in: ["Assigned", "In Progress", "Escalated"] }
    });
    const resolvedComplaints = await Complaint.countDocuments({ status: "Resolved" });

    res.json({
      totalUsers,
      totalCitizens,
      totalStaff,
      totalComplaints,
      submittedComplaints,
      inProgressComplaints,
      resolvedComplaints
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const deleteUser = async (req, res) => {
  try {
    const userId = req.params.id;

    const user = await User.findById(userId);

    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    // Prevent deleting admin
    if (user.role === "admin") {
      return res.status(403).json({
        message: "Admin account cannot be deleted"
      });
    }

    await user.deleteOne();

    res.json({
      message: "User removed successfully"
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};