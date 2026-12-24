
const express = require("express");
const StudySession = require("../models/StudySession");
const authMiddleware = require("../middleware/authMiddleware");

const router = express.Router();

// Protect all session routes
router.use(authMiddleware);

// ADD STUDY SESSION
router.post("/", async (req, res) => {
  try {
    const { subject, topic, studyDate, duration, reminderTime } = req.body;

    if (!subject || !topic || !studyDate || !duration || !reminderTime) {
      return res.status(400).json({
        message: "Please fill in all fields."
      });
    }

    const session = await StudySession.create({
      subject,
      topic,
      studyDate,
      duration,
      reminderTime,
      user: req.user.id
    });

    res.status(201).json({
      message: "Study session added successfully.",
      session
    });
  } catch (error) {
    res.status(500).json({
      message: "Failed to add study session.",
      error: error.message
    });
  }
});

// GET ALL STUDY SESSIONS
router.get("/", async (req, res) => {
  try {
    const sessions = await StudySession.find({
      user: req.user.id
    }).sort({ studyDate: 1 });

    res.status(200).json(sessions);
  } catch (error) {
    res.status(500).json({
      message: "Failed to fetch study sessions.",
      error: error.message
    });
  }
});

// GET ONE STUDY SESSION
router.get("/:id", async (req, res) => {
  try {
    const session = await StudySession.findOne({
      _id: req.params.id,
      user: req.user.id
    });

    if (!session) {
      return res.status(404).json({
        message: "Study session not found."
      });
    }

    res.status(200).json(session);
  } catch (error) {
    res.status(500).json({
      message: "Failed to fetch study session.",
      error: error.message
    });
  }
});

// UPDATE STUDY SESSION
router.put("/:id", async (req, res) => {
  try {
    const allowedFields = [
      "subject",
      "topic",
      "studyDate",
      "duration",
      "reminderTime",
      "status"
    ];

    const updates = {};

    allowedFields.forEach((field) => {
      if (req.body[field] !== undefined) {
        updates[field] = req.body[field];
      }
    });

    const session = await StudySession.findOneAndUpdate(
      {
        _id: req.params.id,
        user: req.user.id
      },
      updates,
      {
        new: true,
        runValidators: true
      }
    );

    if (!session) {
      return res.status(404).json({
        message: "Study session not found."
      });
    }

    res.status(200).json({
      message: "Study session updated successfully.",
      session
    });
  } catch (error) {
    res.status(500).json({
      message: "Failed to update study session.",
      error: error.message
    });
  }
});

// DELETE STUDY SESSION
router.delete("/:id", async (req, res) => {
  try {
    const session = await StudySession.findOneAndDelete({
      _id: req.params.id,
      user: req.user.id
    });

    if (!session) {
      return res.status(404).json({
        message: "Study session not found."
      });
    }

    res.status(200).json({
      message: "Study session deleted successfully."
    });
  } catch (error) {
    res.status(500).json({
      message: "Failed to delete study session.",
      error: error.message
    });
  }
});

// CHANGE SESSION STATUS
router.patch("/:id/status", async (req, res) => {
  try {
    const { status } = req.body;

    if (!["Pending", "Completed"].includes(status)) {
      return res.status(400).json({
        message: "Status must be Pending or Completed."
      });
    }

    const session = await StudySession.findOneAndUpdate(
      {
        _id: req.params.id,
        user: req.user.id
      },
      { status },
      {
        new: true,
        runValidators: true
      }
    );

    if (!session) {
      return res.status(404).json({
        message: "Study session not found."
      });
    }

    res.status(200).json({
      message: "Study session status updated.",
      session
    });
  } catch (error) {
    res.status(500).json({
      message: "Failed to update status.",
      error: error.message
    });
  }
});

module.exports = router;
