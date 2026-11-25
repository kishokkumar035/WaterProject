
const prisma = require("../config/prisma");
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");

// CUSTOMER REGISTRATION (requires verified OTP)
const register = async (req, res) => {
    try {
        const { name, email, password, phone, address } = req.body;

        if (!name || !email || !password) {
            return res.status(400).json({
                message: "Name, email and password are required"
            });
        }

        if (typeof name !== "string" || !name.trim()) {
            return res.status(400).json({ message: "Invalid name" });
        }

        if (typeof email !== "string" || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
            return res.status(400).json({ message: "Invalid email address" });
        }

        if (typeof password !== "string" || password.length < 8) {
            return res.status(400).json({ message: "Password must contain at least 8 characters" });
        }

        const normalizedEmail = email.trim().toLowerCase();

        // Verify that OTP was verified
        const { isOTPVerified, clearOTP } = require("./otpController");
        if (!isOTPVerified(normalizedEmail)) {
            return res.status(400).json({
                message: "Please verify your email with OTP before registering"
            });
        }

        const existingUser = await prisma.user.findUnique({
            where: { email: normalizedEmail }
        });

        if (existingUser) {
            return res.status(409).json({ message: "Email already registered" });
        }

        const hashedPassword = await bcrypt.hash(password, 12);

        const user = await prisma.user.create({
            data: {
                name: name.trim(),
                email: normalizedEmail,
                password: hashedPassword,
                phone,
                address
            },
            select: {
                id: true,
                name: true,
                email: true,
                phone: true,
                address: true,
                role: true,
                createdAt: true
            }
        });

        clearOTP(normalizedEmail);

        return res.status(201).json({
            message: "Registration successful",
            data: user
        });

    } catch (error) {
        console.error("REGISTER ERROR:", error);
        return res.status(500).json({ message: "Registration failed" });
    }
};


// GET CURRENT USER (from token)
const getMe = async (req, res) => {
    try {
        const user = await prisma.user.findUnique({
            where: { id: req.user.userId },
            select: {
                id: true,
                name: true,
                email: true,
                phone: true,
                address: true,
                role: true,
                createdAt: true
            }
        });

        if (!user) {
            return res.status(401).json({ message: "User not found" });
        }

        return res.status(200).json({
            message: "Authenticated successfully",
            user
        });

    } catch (error) {
        console.error("GET ME ERROR:", error);
        return res.status(500).json({ message: "Failed to fetch user" });
    }
};

// CUSTOMER AND ADMIN LOGIN
const login = async (req, res) => {
    try {
        const { email, password, role } = req.body;

        if (
            typeof email !== "string" ||
            !email.trim() ||
            typeof password !== "string" ||
            !password
        ) {
            return res.status(400).json({
                message: "Email and password are required"
            });
        }

        // Validate selected role when supplied.
        if (role && !["CUSTOMER", "ADMIN"].includes(role)) {
            return res.status(400).json({
                message: "Invalid login role"
            });
        }

        const user = await prisma.user.findUnique({
            where: {
                email: email.trim().toLowerCase()
            }
        });

        if (!user) {
            return res.status(401).json({
                message: "Invalid email or password"
            });
        }

        const isPasswordValid = await bcrypt.compare(
            password,
            user.password
        );

        if (!isPasswordValid) {
            return res.status(401).json({
                message: "Invalid email or password"
            });
        }

        // Do not issue a cookie if the selected role is incorrect.
        if (role && user.role !== role) {
            return res.status(403).json({
                message: `This account is not registered as ${role}.`
            });
        }

        if (!process.env.JWT_SECRET) {
            throw new Error("JWT_SECRET is not configured");
        }

        const token = jwt.sign(
            {
                userId: user.id,
                role: user.role
            },
            process.env.JWT_SECRET,
            {
                expiresIn: "1d"
            }
        );

        // Shared HttpOnly cookie for frontend and admin applications.
        res.cookie("canmate_token", token, {
            httpOnly: true,
            secure: process.env.NODE_ENV === "production",
            sameSite: "lax",
            path: "/",
            maxAge: 24 * 60 * 60 * 1000
        });

        return res.status(200).json({
            message: "Login successful",
            token,
            user: {
                id: user.id,
                name: user.name,
                email: user.email,
                role: user.role
            }
        });

    } catch (error) {
        console.error("LOGIN ERROR:", error);

        return res.status(500).json({
            message: "Login failed"
        });
    }
};

// UPDATE CURRENT USER PROFILE
const updateMe = async (req, res) => {
    try {
        const { name, phone, address } = req.body;
        const data = {};

        if (name !== undefined) {
            if (typeof name !== "string" || !name.trim()) {
                return res.status(400).json({ message: "Invalid name" });
            }
            data.name = name.trim();
        }
        if (phone !== undefined) data.phone = phone;
        if (address !== undefined) data.address = address;

        if (Object.keys(data).length === 0) {
            return res.status(400).json({ message: "No fields to update" });
        }

        const user = await prisma.user.update({
            where: { id: req.user.userId },
            data,
            select: { id: true, name: true, email: true, phone: true, address: true, role: true }
        });

        return res.status(200).json({ message: "Profile updated successfully", user });
    } catch (error) {
        console.error("UPDATE ME ERROR:", error);
        return res.status(500).json({ message: "Failed to update profile" });
    }
};

module.exports = {
    register,
    login,
    getMe,
    updateMe
};
