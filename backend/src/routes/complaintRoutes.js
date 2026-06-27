import express from "express";
import {
  createComplaint,
  getComplaints,
  getComplaintById,
  addRemark,
  assignComplaint,
  updateComplaintStatus,
  escalateComplaint,
  addFeedback
} from "../controllers/complaintController.js";

import { protect } from "../middleware/authMiddleware.js";
import { authorizeRoles } from "../middleware/roleMiddleware.js";

const router = express.Router();

router
  .route("/")
  .post(protect, authorizeRoles("citizen", "helpdesk"), createComplaint)
  .get(protect, getComplaints);

router.get("/:id", protect, getComplaintById);

router.put(
  "/:id/remark",
  protect,
  authorizeRoles("admin", "officer", "department_head"),
  addRemark
);

router.put(
  "/:id/assign",
  protect,
  authorizeRoles("admin", "helpdesk", "department_head"),
  assignComplaint
);

router.put(
  "/:id/status",
  protect,
  authorizeRoles("admin", "officer", "department_head"),
  updateComplaintStatus
);

router.put(
  "/:id/escalate",
  protect,
  authorizeRoles("officer"),
  escalateComplaint
);

router.put(
  "/:id/feedback",
  protect,
  authorizeRoles("citizen"),
  addFeedback
);

export default router;