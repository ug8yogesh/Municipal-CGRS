import Complaint from "../models/Complaint.js";

const generateComplaintId = async () => {
  const today = new Date();

  const datePart = today.toISOString().slice(0, 10).replace(/-/g, "");

  // count today's complaints
  const count = await Complaint.countDocuments({
    createdAt: {
      $gte: new Date(today.setHours(0, 0, 0, 0)),
      $lte: new Date(today.setHours(23, 59, 59, 999))
    }
  });

  const serial = String(count + 1).padStart(3, "0");

  return `CGRS-${datePart}-${serial}`;
};

export default generateComplaintId;