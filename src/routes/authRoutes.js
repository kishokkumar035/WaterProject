const express = require("express");
const router = express.Router();

const authenticateToken = require("../middleware/authMiddleware");
const { register, login, getMe, updateMe } = require("../controllers/authController");
const {
    sendRegisterOTP,
    verifyRegisterOTP,
    sendForgotPasswordOTP,
    resetPassword,
} = require("../controllers/otpController");

// OTP routes (no auth required)
router.post("/otp/send", sendRegisterOTP);
router.post("/otp/verify", verifyRegisterOTP);
router.post("/forgot-password/send", sendForgotPasswordOTP);
router.post("/forgot-password/reset", resetPassword);

// Customer registration (requires verified OTP)
router.post("/register", register);
// Customer & Admin login
router.post("/login", login);

router.get("/test", (req, res) => {
    res.send("Auth routes are working!");
});

// Get current authenticated user (full profile from DB)
router.get("/me", authenticateToken, getMe);

// Update current user profile
router.patch("/me", authenticateToken, updateMe);

module.exports = router;
