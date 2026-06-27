import dotenv from "dotenv";
import connectDB from "../config/db.js";
import User from "../models/User.js";

dotenv.config();

const run = async () => {
  try {
    await connectDB();

    const existingAdmin = await User.findOne({ employeeId: "ADM001" });

    if (existingAdmin) {
      console.log("Admin already exists");
      process.exit();
    }

    const admin = new User({
      name: "System Admin",
      mobile: "9999999999",
      employeeId: "ADM001",
      password: "Admin@123",
      role: "admin",
      department: "Administration",
      isActive: true
    });

    await admin.save();

    console.log("Admin created successfully");
    process.exit();
  } catch (error) {
    console.error("Error creating admin:", error.message);
    process.exit(1);
  }
};

run();