import express from "express";
import { protect } from "../middleware/authMiddleware.js";
import { authorizeRoles } from "../middleware/roleMiddleware.js";
import { createStaff, getAllUsers, getAdminStats } from "../controllers/adminController.js";
import { deleteUser } from "../controllers/adminController.js";

const router = express.Router();

router.get("/test", protect, authorizeRoles("admin"), (req, res) => {
  res.json({
    message: "Admin access granted",
    user: req.user
  });
});

router.get("/stats", protect, authorizeRoles("admin"), getAdminStats);
router.post("/users", protect, authorizeRoles("admin"), createStaff);
router.get("/users", protect, authorizeRoles("admin"), getAllUsers);
router.delete("/users/:id", deleteUser);

export default router;