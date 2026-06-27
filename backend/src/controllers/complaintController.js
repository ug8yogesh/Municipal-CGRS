import Complaint from "../models/Complaint.js";
import generateComplaintId from "../utils/generateComplaintId.js";

export const createComplaint = async (req, res) => {
  try {
    const { title, description, category, department, priority, location } = req.body;

    if (!title || !description || !category || !department) {
      return res.status(400).json({
        message: "Title, description, category and department are required"
      });
    }

    const complaintId = await generateComplaintId();

    const complaint = await Complaint.create({
      complaintId,
      citizen: req.user._id,
      title,
      description,
      category,
      department,
      priority: priority || "Medium",
      location: location || ""
    });

    res.status(201).json({
      message: "Complaint registered successfully",
      complaint
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const getComplaints = async (req, res) => {
  try {
    let query = {};

    if (req.user.role === "citizen") {
      query.citizen = req.user._id;
    }

    if (req.user.role === "officer") {
      query.$or = [{ assignedTo: req.user._id }, { department: req.user.department }];
    }

    if (req.user.role === "department_head") {
      query.department = req.user.department;
    }

    const complaints = await Complaint.find(query)
      .populate("citizen", "name mobile")
      .populate("assignedTo", "name employeeId department")
      .populate("escalatedTo", "name employeeId department")
      .sort({ createdAt: -1 });

    res.json({
      count: complaints.length,
      complaints
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const getComplaintById = async (req, res) => {
  try {
    const complaint = await Complaint.findById(req.params.id)
      .populate("citizen", "name mobile")
      .populate("assignedTo", "name employeeId")
      .populate("escalatedTo", "name employeeId")
      .populate("remarks.addedBy", "name role");

    if (!complaint) {
      return res.status(404).json({ message: "Complaint not found" });
    }

    res.json(complaint);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const addRemark = async (req, res) => {
  try {
    const { text } = req.body;

    if (!text) {
      return res.status(400).json({ message: "Remark text is required" });
    }

    const complaint = await Complaint.findById(req.params.id);

    if (!complaint) {
      return res.status(404).json({ message: "Complaint not found" });
    }

    complaint.remarks.push({
      text,
      addedBy: req.user._id,
      role: req.user.role
    });

    await complaint.save();

    res.json({
      message: "Remark added successfully",
      complaint
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const assignComplaint = async (req, res) => {
  try {
    const { assignedTo, department } = req.body;

    const complaint = await Complaint.findById(req.params.id);

    if (!complaint) {
      return res.status(404).json({ message: "Complaint not found" });
    }

    complaint.assignedTo = assignedTo || null;
    complaint.department = department || complaint.department;
    complaint.status = "Assigned";
    complaint.assignedAt = new Date();
    complaint.statusUpdatedAt = new Date();

    complaint.resolutionNote = "";
    complaint.resolvedBy = null;
    complaint.escalatedReason = "";
    complaint.escalatedTo = null;

    await complaint.save();

    res.json({
      message: "Complaint assigned successfully",
      complaint
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const updateComplaintStatus = async (req, res) => {
  try {
    const { status, resolutionNote } = req.body;

    const complaint = await Complaint.findById(req.params.id);

    if (!complaint) {
      return res.status(404).json({ message: "Complaint not found" });
    }

    complaint.status = status || complaint.status;
    complaint.statusUpdatedAt = new Date();

    if (resolutionNote) {
      complaint.resolutionNote = resolutionNote;
      complaint.resolvedBy = req.user._id;
    }

    await complaint.save();

    res.json({
      message: "Complaint status updated successfully",
      complaint
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const escalateComplaint = async (req, res) => {
  try {
    const { escalatedTo, escalatedReason } = req.body;

    if (!escalatedTo || !escalatedReason) {
      return res.status(400).json({
        message: "escalatedTo and escalatedReason are required"
      });
    }

    const complaint = await Complaint.findById(req.params.id);

    if (!complaint) {
      return res.status(404).json({ message: "Complaint not found" });
    }

    complaint.status = "Escalated";
    complaint.escalatedTo = escalatedTo;
    complaint.escalatedReason = escalatedReason;
    complaint.statusUpdatedAt = new Date();

    complaint.remarks.push({
      text: `Escalated: ${escalatedReason}`,
      addedBy: req.user._id,
      role: req.user.role
    });

    await complaint.save();

    res.json({
      message: "Complaint escalated successfully",
      complaint
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const addFeedback = async (req, res) => {
  try {
    const { rating, comment } = req.body;

    if (!rating) {
      return res.status(400).json({ message: "Rating is required" });
    }

    const complaint = await Complaint.findById(req.params.id);

    if (!complaint) {
      return res.status(404).json({ message: "Complaint not found" });
    }

    if (complaint.status !== "Resolved") {
      return res.status(400).json({
        message: "Feedback can only be given after resolution"
      });
    }

    complaint.feedback = {
      rating,
      comment: comment || "",
      givenAt: new Date()
    };

    await complaint.save();

    res.json({
      message: "Feedback submitted successfully",
      complaint
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};