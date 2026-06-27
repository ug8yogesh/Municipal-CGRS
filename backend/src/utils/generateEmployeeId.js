import User from "../models/User.js";

const departmentMap = {
  "Electrical Department": "ELE",
  "Water Department": "WAT",
  "Public Works Department": "PWD",
  "Sanitation Department": "SAN",
  "Revenue Department": "REV"
};

const roleMap = {
  officer: "OFF",
  department_head: "DH",
  helpdesk: "HD"
};

const generateEmployeeId = async (department, role) => {
  const deptCode = departmentMap[department];
  const roleCode = roleMap[role];

  if (!deptCode || !roleCode) {
    throw new Error("Invalid department or role for employee ID generation");
  }

  const prefix = `${deptCode}-${roleCode}-`;

  const existingUsers = await User.find({
    employeeId: { $regex: `^${prefix}` }
  }).select("employeeId");

  let maxNumber = 0;

  existingUsers.forEach((user) => {
    const parts = user.employeeId.split("-");
    const numberPart = parts[2];
    const number = parseInt(numberPart, 10);

    if (!isNaN(number) && number > maxNumber) {
      maxNumber = number;
    }
  });

  const nextNumber = String(maxNumber + 1).padStart(3, "0");
  return `${prefix}${nextNumber}`;
};

export default generateEmployeeId;