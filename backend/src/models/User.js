import mongoose from "mongoose";
import bcrypt from "bcryptjs";

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true
    },
    mobile: {
      type: String,
      unique: true,
      sparse: true
    },
    employeeId: {
      type: String,
      unique: true,
      sparse: true
    },
    password: {
      type: String,
      default: null
    },
    role: {
      type: String,
      enum: ["citizen", "admin", "helpdesk", "officer", "department_head"],
      default: "citizen"
    },
    department: {
      type: String,
      default: null
    },
    isActive: {
      type: Boolean,
      default: true
    },
    isMobileVerified: {
      type: Boolean,
      default: false
    },
    otp: String,
    otpExpiresAt: Date
  },
  { timestamps: true }
);

userSchema.pre("save", async function () {
  if (!this.isModified("password") || !this.password) return;

  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
});

userSchema.methods.matchPassword = async function (enteredPassword) {
  return await bcrypt.compare(enteredPassword, this.password);
};

export default mongoose.model("User", userSchema);