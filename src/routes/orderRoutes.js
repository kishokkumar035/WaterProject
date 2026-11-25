const express = require("express");
const router = express.Router();

const authenticateToken = require("../middleware/authMiddleware");
const adminMiddleware = require("../middleware/adminMiddleware");
const orderController = require("../controllers/orderController");

// Customer routes
router.post("/", authenticateToken, orderController.createOrder);
router.get("/my-orders", authenticateToken, orderController.getMyOrders);

// Customer cancel their own PENDING order
router.patch("/:id/cancel", authenticateToken, async (req, res) => {
    const orderId = Number(req.params.id);
    const prisma = require("../config/prisma");

    if (!Number.isSafeInteger(orderId) || orderId <= 0) {
        return res.status(400).json({ message: "Invalid order ID" });
    }

    const order = await prisma.order.findFirst({
        where: { id: orderId, userId: req.user.userId }
    });

    if (!order) return res.status(404).json({ message: "Order not found" });
    if (order.status !== "PENDING") {
        return res.status(400).json({ message: "Only PENDING orders can be cancelled" });
    }

    const updated = await prisma.order.update({
        where: { id: orderId },
        data: { status: "CANCELLED" }
    });

    return res.status(200).json({ message: "Order cancelled", data: updated });
});

// Customer submit UPI transaction ID for their order's payment
router.patch("/:id/payment-transaction", authenticateToken, async (req, res) => {
    try {
        const orderId = Number(req.params.id);
        const { transactionId } = req.body;

        if (!Number.isSafeInteger(orderId) || orderId <= 0) {
            return res.status(400).json({ message: "Invalid order ID" });
        }

        if (typeof transactionId !== "string" || !transactionId.trim()) {
            return res.status(400).json({ message: "Transaction ID is required" });
        }

        const prisma = require("../config/prisma");

        // Verify the order belongs to this user
        const order = await prisma.order.findFirst({
            where: { id: orderId, userId: req.user.userId },
            include: { payments: true }
        });

        if (!order) return res.status(404).json({ message: "Order not found" });

        // Find the pending UPI payment
        const payment = order.payments.find((p) => p.method === "UPI" && p.status === "PENDING");

        if (!payment) {
            return res.status(400).json({ message: "No pending UPI payment for this order" });
        }

        const updated = await prisma.payment.update({
            where: { id: payment.id },
            data: {
                transactionReference: transactionId.trim(),
            },
        });

        return res.status(200).json({ message: "Transaction ID submitted", data: updated });
    } catch (error) {
        console.error("PAYMENT TRANSACTION ERROR:", error);
        return res.status(500).json({ message: "Failed to update payment" });
    }
});

// Admin route
router.get(
    "/admin/all",
    authenticateToken,
    adminMiddleware,
    orderController.getAllOrders
);

router.patch(
    "/admin/:id/status",
    authenticateToken,
    adminMiddleware,
    orderController.updateOrderStatus
);

// Order details
router.get("/:id", authenticateToken, orderController.getOrderById);

module.exports = router;