const express = require("express");
const router = express.Router();

const authenticateToken = require("../middleware/authMiddleware");
const adminMiddleware = require("../middleware/adminMiddleware");
const adminController = require("../controllers/adminController");
const orderController = require("../controllers/orderController");
const paymentController = require("../controllers/paymentController");
const { getAllFeedback } = require("../controllers/feedbackController");
const { addClient, removeClient } = require("../services/notificationService");

// All admin routes require authentication and ADMIN role
router.use(authenticateToken, adminMiddleware);

// Dashboard
router.get("/dashboard", adminController.getDashboard);

// Sales Reports
router.get("/reports/sales", adminController.getSalesReport);

// Customer management
router.get("/customers", adminController.getAllCustomers);
router.get("/customers/:id", adminController.getCustomerById);

// Order management
router.get("/orders", orderController.getAdminOrders);
router.get("/orders/:id", orderController.getAdminOrderById);
router.patch("/orders/:id/status", orderController.updateOrderStatus);

// Payment management
router.post("/payments", paymentController.createPayment);
router.get("/payments", paymentController.getAdminPayments);
router.get("/orders/:orderId/payments", paymentController.getOrderPayments);
router.patch("/payments/:id/status", paymentController.updatePaymentStatus);

// Feedback
router.get("/feedback", getAllFeedback);

// Real-time SSE stream — admin notification feed
router.get("/notifications/stream", (req, res) => {
    res.setHeader("Content-Type", "text/event-stream");
    res.setHeader("Cache-Control", "no-cache");
    res.setHeader("Connection", "keep-alive");
    res.setHeader("X-Accel-Buffering", "no");
    res.flushHeaders();

    // Send a heartbeat immediately so the client knows it's connected
    res.write("event: connected\ndata: {}\n\n");

    addClient(res);

    // Heartbeat every 25 s to keep the connection alive through proxies
    const heartbeat = setInterval(() => {
        try { res.write(": heartbeat\n\n"); } catch { clearInterval(heartbeat); }
    }, 25000);

    req.on("close", () => {
        clearInterval(heartbeat);
        removeClient(res);
    });
});

module.exports = router;
