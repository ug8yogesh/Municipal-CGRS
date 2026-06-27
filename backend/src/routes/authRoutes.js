import express from "express";
import {
  sendOtp,
  verifyOtp,
  staffLogin,
  getMe,
  getStaffDirectory,
  changePassword,
  sendStaffResetOtp,
  resetStaffPassword
} from "../controllers/authController.js";
import { protect } from "../middleware/authMiddleware.js";

const router = express.Router();

router.post("/send-otp", sendOtp);
router.post("/verify-otp", verifyOtp);
router.post("/staff-login", staffLogin);

router.post("/staff-forgot-password/send-otp", sendStaffResetOtp);
router.put("/staff-forgot-password/reset", resetStaffPassword);

router.get("/me", protect, getMe);
router.get("/staff-directory", protect, getStaffDirectory);
router.put("/change-password", protect, changePassword);

export default router;