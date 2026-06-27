import jwt from "jsonwebtoken";
import User from "../models/User.js";
import generateOtp from "../utils/generateOtp.js";
import sendMockSms from "../utils/sendMockSms.js";

const generateToken = (user) => {
  return jwt.sign(
    { id: user._id, role: user.role },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRES_IN }
  );
};

// Send OTP
export const sendOtp = async (req, res) => {
  try {
    const { mobile } = req.body;

    if (!/^[6-9]\d{9}$/.test(mobile)) {
      return res.status(400).json({ message: "Invalid mobile number" });
    }

    let user = await User.findOne({ mobile });

    if (!user) {
      user = await User.create({
        name: "Citizen",
        mobile,
        role: "citizen"
      });
    }

    const otp = generateOtp();

    user.otp = otp;
    user.otpExpiresAt = new Date(Date.now() + 5 * 60 * 1000);
    await user.save();

    await sendMockSms(mobile, otp);

    res.json({
      message: "OTP sent successfully",
      otp
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Verify OTP
export const verifyOtp = async (req, res) => {
  try {
    const { mobile, otp } = req.body;

    const user = await User.findOne({ mobile });

    if (!user) return res.status(404).json({ message: "User not found" });

    if (user.otp !== otp) {
      return res.status(400).json({ message: "Invalid OTP" });
    }

    if (user.otpExpiresAt < new Date()) {
      return res.status(400).json({ message: "OTP expired" });
    }

    user.isMobileVerified = true;
    user.otp = null;
    user.otpExpiresAt = null;
    await user.save();

    const token = generateToken(user);

    res.json({
      message: "Login successful",
      token,
      user
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Staff login
export const staffLogin = async (req, res) => {
  try {
    const { employeeId, password } = req.body;

    const user = await User.findOne({ employeeId });

    if (!user) return res.status(401).json({ message: "Invalid credentials" });

    if (!user.isActive) {
      return res.status(403).json({ message: "Account disabled" });
    }

    const isMatch = await user.matchPassword(password);

    if (!isMatch) {
      return res.status(401).json({ message: "Invalid credentials" });
    }

    const token = generateToken(user);

    res.json({
      message: "Login successful",
      token,
      user
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const getMe = async (req, res) => {
  res.json({
    user: req.user
  });
};

export const getStaffDirectory = async (req, res) => {
  try {
    const users = await User.find({
      role: { $in: ["admin", "helpdesk", "officer", "department_head"] }
    }).select("-password -otp -otpExpiresAt");

    res.json({
      users
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const changePassword = async (req, res) => {
  try {
    const { currentPassword, newPassword } = req.body;

    if (!currentPassword || !newPassword) {
      return res.status(400).json({
        message: "Current password and new password are required"
      });
    }

    const passwordRegex =
      /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&#^()_\-+=])[A-Za-z\d@$!%*?&#^()_\-+=]{8,}$/;

    if (!passwordRegex.test(newPassword)) {
      return res.status(400).json({
        message:
          "New password must be at least 8 characters and include uppercase, lowercase, number and special character"
      });
    }

    const user = await User.findById(req.user._id);

    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    const isMatch = await user.matchPassword(currentPassword);

    if (!isMatch) {
      return res.status(400).json({ message: "Current password is incorrect" });
    }

    user.password = newPassword;
    await user.save();

    res.json({
      message: "Password changed successfully"
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Staff forgot password - send OTP
export const sendStaffResetOtp = async (req, res) => {
  try {
    const { employeeId, mobile } = req.body;

    if (!employeeId || !mobile) {
      return res.status(400).json({
        message: "Employee ID and mobile number are required"
      });
    }

    const user = await User.findOne({ employeeId, mobile });

    if (!user) {
      return res.status(404).json({
        message: "No staff account found with the given employee ID and mobile number"
      });
    }

    const otp = generateOtp();

    user.otp = otp;
    user.otpExpiresAt = new Date(Date.now() + 5 * 60 * 1000);
    await user.save();

    await sendMockSms(mobile, otp);

    res.json({
      message: "Reset OTP sent successfully",
      otp
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Staff forgot password - reset using OTP
export const resetStaffPassword = async (req, res) => {
  try {
    const { employeeId, mobile, otp, newPassword } = req.body;

    if (!employeeId || !mobile || !otp || !newPassword) {
      return res.status(400).json({
        message: "Employee ID, mobile number, OTP and new password are required"
      });
    }

    const passwordRegex =
      /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&#^()_\-+=])[A-Za-z\d@$!%*?&#^()_\-+=]{8,}$/;

    if (!passwordRegex.test(newPassword)) {
      return res.status(400).json({
        message:
          "New password must be at least 8 characters and include uppercase, lowercase, number and special character"
      });
    }

    const user = await User.findOne({ employeeId, mobile });

    if (!user) {
      return res.status(404).json({
        message: "No staff account found with the given employee ID and mobile number"
      });
    }

    if (user.otp !== otp) {
      return res.status(400).json({ message: "Invalid OTP" });
    }

    if (!user.otpExpiresAt || user.otpExpiresAt < new Date()) {
      return res.status(400).json({ message: "OTP expired" });
    }

    user.password = newPassword;
    user.otp = null;
    user.otpExpiresAt = null;
    await user.save();

    res.json({
      message: "Password reset successful"
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};