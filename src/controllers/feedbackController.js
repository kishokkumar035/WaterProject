const prisma = require("../config/prisma");

// CUSTOMER: submit feedback
const submitFeedback = async (req, res) => {
    try {
        const { rating, message } = req.body;

        if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
            return res.status(400).json({ message: "Rating must be 1–5" });
        }

        if (typeof message !== "string" || !message.trim()) {
            return res.status(400).json({ message: "Message is required" });
        }

        const feedback = await prisma.feedback.create({
            data: {
                userId: req.user.userId,
                rating,
                message: message.trim()
            }
        });

        return res.status(201).json({ message: "Feedback submitted. Thank you!", data: feedback });
    } catch (error) {
        console.error("SUBMIT FEEDBACK ERROR:", error);
        return res.status(500).json({ message: "Failed to submit feedback" });
    }
};

// CUSTOMER: get own feedback
const getMyFeedback = async (req, res) => {
    try {
        const feedbacks = await prisma.feedback.findMany({
            where: { userId: req.user.userId },
            orderBy: { createdAt: "desc" }
        });

        return res.status(200).json({ message: "Feedback fetched", data: feedbacks });
    } catch (error) {
        return res.status(500).json({ message: "Failed to fetch feedback" });
    }
};

// ADMIN: get all feedback
const getAllFeedback = async (req, res) => {
    try {
        const feedbacks = await prisma.feedback.findMany({
            orderBy: { createdAt: "desc" },
            include: {
                user: { select: { id: true, name: true, email: true } }
            }
        });

        return res.status(200).json({ message: "All feedback fetched", data: feedbacks });
    } catch (error) {
        return res.status(500).json({ message: "Failed to fetch feedback" });
    }
};

module.exports = { submitFeedback, getMyFeedback, getAllFeedback };
