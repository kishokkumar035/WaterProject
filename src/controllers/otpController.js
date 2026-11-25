const crypto = require("crypto");
const nodemailer = require("nodemailer");

// In-memory OTP store: { email: { code, expires, purpose } }
const otpStore = new Map();

function generateOTP() {
    return String(crypto.randomInt(100000, 999999));
}

// Configure transporter lazily — only when needed
let transporter = null;
function getTransporter() {
    if (transporter) return transporter;

    // For development, use a test account or a configured SMTP
    // In production, set these env vars:
    // SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASS
    if (process.env.SMTP_HOST && process.env.SMTP_USER) {
        transporter = nodemailer.createTransport({
            host: process.env.SMTP_HOST,
            port: Number(process.env.SMTP_PORT || 587),
            secure: false,
            auth: {
                user: process.env.SMTP_USER,
                pass: process.env.SMTP_PASS,
            },
        });
    } else {
        // Ethereal test account for development
        transporter = nodemailer.createTransport({
            host: "smtp.ethereal.email",
            port: 587,
            secure: false,
            auth: {
                user: "ethereal@example.com",
                pass: "dummy",
            },
        });
    }
    return transporter;
}

async function sendOTPEmail(email, code, purpose) {
    const subject = purpose === "register"
        ? "CanMate — Verify Your Email"
        : "CanMate — Password Reset OTP";

    const text = `Your CanMate verification code is: ${code}\n\nThis code expires in 5 minutes.\n\nIf you didn't request this, please ignore this email.`;

    const html = `
    <div style="font-family:Arial,sans-serif;max-width:480px;margin:0 auto;padding:24px;">
        <div style="background:#0A1F44;color:white;padding:24px;border-radius:12px 12px 0 0;text-align:center;">
            <h1 style="margin:0;font-size:24px;">CanMate</h1>
            <p style="margin:4px 0 0;color:#7FB3D5;font-size:13px;">Water Delivery Service</p>
        </div>
        <div style="background:#F0F7FF;padding:32px;border-radius:0 0 12px 12px;text-align:center;">
            <p style="font-size:16px;color:#0A1F44;margin-bottom:20px;">
                Your verification code is:
            </p>
            <div style="font-size:36px;font-weight:bold;letter-spacing:8px;color:#0062C3;background:white;padding:16px;border-radius:8px;border:2px dashed #0062C3;">
                ${code}
            </div>
            <p style="font-size:13px;color:#666;margin-top:20px;">
                This code expires in 5 minutes.
            </p>
        </div>
    </div>`;

    try {
        const tp = getTransporter();
        await tp.sendMail({
            from: process.env.SMTP_FROM || "CanMate <noreply@canmate.com>",
            to: email,
            subject,
            text,
            html,
        });
        return true;
    } catch (err) {
        console.error("SEND OTP EMAIL ERROR:", err.message);
        return false;
    }
}

// ── Send OTP for registration ─────────────────────────────────────────────
const sendRegisterOTP = async (req, res) => {
    try {
        const { email } = req.body;

        if (typeof email !== "string" || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
            return res.status(400).json({ message: "Valid email is required" });
        }

        const normalizedEmail = email.trim().toLowerCase();

        // Check if already registered
        const prisma = require("../config/prisma");
        const existing = await prisma.user.findUnique({ where: { email: normalizedEmail } });
        if (existing) {
            return res.status(409).json({ message: "Email already registered. Please log in." });
        }

        const code = generateOTP();
        otpStore.set(normalizedEmail, {
            code,
            expires: Date.now() + 5 * 60 * 1000,
            purpose: "register",
        });

        const sent = await sendOTPEmail(normalizedEmail, code, "register");

        // In development, return the OTP in the response for testing
        // (remove in production)
        return res.status(200).json({
            message: sent
                ? "OTP sent to your email"
                : "OTP generated (email not sent in dev mode)",
            devOtp: process.env.NODE_ENV === "production" ? undefined : code,
        });
    } catch (error) {
        console.error("SEND REGISTER OTP ERROR:", error);
        return res.status(500).json({ message: "Failed to send OTP" });
    }
};

// ── Verify OTP for registration ──────────────────────────────────────────
const verifyRegisterOTP = async (req, res) => {
    try {
        const { email, otp } = req.body;

        if (!email || !otp) {
            return res.status(400).json({ message: "Email and OTP are required" });
        }

        const normalizedEmail = email.trim().toLowerCase();
        const stored = otpStore.get(normalizedEmail);

        if (!stored || stored.purpose !== "register") {
            return res.status(400).json({ message: "No OTP found. Please request a new one." });
        }

        if (Date.now() > stored.expires) {
            otpStore.delete(normalizedEmail);
            return res.status(400).json({ message: "OTP expired. Please request a new one." });
        }

        if (String(stored.code) !== String(otp).trim()) {
            return res.status(400).json({ message: "Invalid OTP" });
        }

        // OTP verified — mark as verified, keep entry for 10 min
        otpStore.set(normalizedEmail, { ...stored, verified: true });

        return res.status(200).json({ message: "Email verified successfully" });
    } catch (error) {
        console.error("VERIFY REGISTER OTP ERROR:", error);
        return res.status(500).json({ message: "Failed to verify OTP" });
    }
};

// ── Send OTP for forgot password ──────────────────────────────────────────
const sendForgotPasswordOTP = async (req, res) => {
    try {
        const { email } = req.body;

        if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
            return res.status(400).json({ message: "Valid email is required" });
        }

        const normalizedEmail = email.trim().toLowerCase();
        const prisma = require("../config/prisma");

        const user = await prisma.user.findUnique({ where: { email: normalizedEmail } });
        if (!user) {
            return res.status(404).json({ message: "No account found with this email" });
        }

        const code = generateOTP();
        otpStore.set(normalizedEmail, {
            code,
            expires: Date.now() + 5 * 60 * 1000,
            purpose: "forgot",
        });

        const sent = await sendOTPEmail(normalizedEmail, code, "forgot");

        return res.status(200).json({
            message: sent
                ? "Password reset OTP sent to your email"
                : "OTP generated (email not sent in dev mode)",
            devOtp: process.env.NODE_ENV === "production" ? undefined : code,
        });
    } catch (error) {
        console.error("SEND FORGOT OTP ERROR:", error);
        return res.status(500).json({ message: "Failed to send OTP" });
    }
};

// ── Reset password with OTP ────────────────────────────────────────────────
const resetPassword = async (req, res) => {
    try {
        const { email, otp, newPassword } = req.body;

        if (!email || !otp || !newPassword) {
            return res.status(400).json({ message: "Email, OTP and new password are required" });
        }

        if (typeof newPassword !== "string" || newPassword.length < 8) {
            return res.status(400).json({ message: "Password must be at least 8 characters" });
        }

        const normalizedEmail = email.trim().toLowerCase();
        const stored = otpStore.get(normalizedEmail);

        if (!stored || stored.purpose !== "forgot") {
            return res.status(400).json({ message: "No OTP found. Please request a new one." });
        }

        if (Date.now() > stored.expires) {
            otpStore.delete(normalizedEmail);
            return res.status(400).json({ message: "OTP expired. Please request a new one." });
        }

        if (String(stored.code) !== String(otp).trim()) {
            return res.status(400).json({ message: "Invalid OTP" });
        }

        const prisma = require("../config/prisma");
        const bcrypt = require("bcrypt");
        const hashedPassword = await bcrypt.hash(newPassword, 12);

        await prisma.user.update({
            where: { email: normalizedEmail },
            data: { password: hashedPassword },
        });

        otpStore.delete(normalizedEmail);

        return res.status(200).json({ message: "Password reset successfully. Please log in." });
    } catch (error) {
        console.error("RESET PASSWORD ERROR:", error);
        return res.status(500).json({ message: "Failed to reset password" });
    }
};

// ── Check if OTP was verified (used by register flow) ─────────────────────
function isOTPVerified(email) {
    const normalizedEmail = email.trim().toLowerCase();
    const stored = otpStore.get(normalizedEmail);
    return stored && stored.verified && Date.now() < stored.expires + 10 * 60 * 1000;
}

function clearOTP(email) {
    otpStore.delete(email.trim().toLowerCase());
}

module.exports = {
    sendRegisterOTP,
    verifyRegisterOTP,
    sendForgotPasswordOTP,
    resetPassword,
    isOTPVerified,
    clearOTP,
};
