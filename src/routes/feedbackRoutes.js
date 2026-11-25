const express = require("express");
const router = express.Router();
const authenticateToken = require("../middleware/authMiddleware");
const adminMiddleware = require("../middleware/adminMiddleware");
const { submitFeedback, getMyFeedback, getAllFeedback } = require("../controllers/feedbackController");

// Customer routes
router.post("/", authenticateToken, submitFeedback);
router.get("/my", authenticateToken, getMyFeedback);

// Admin route
router.get("/all", authenticateToken, adminMiddleware, getAllFeedback);

module.exports = router;
