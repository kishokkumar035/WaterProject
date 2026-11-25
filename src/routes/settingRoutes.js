const express = require("express");
const router = express.Router();
const authenticateToken = require("../middleware/authMiddleware");
const adminMiddleware = require("../middleware/adminMiddleware");
const { getSettings, updateSettings } = require("../controllers/settingController");

// Public: get all site settings
router.get("/", getSettings);

// Admin: update settings
router.put("/", authenticateToken, adminMiddleware, updateSettings);

module.exports = router;
