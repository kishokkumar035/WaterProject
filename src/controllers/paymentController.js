
const paymentService = require("../services/paymentService");

const PAYMENT_METHODS = [
    "CASH",
    "UPI",
    "CARD",
    "BANK_TRANSFER"
];

const PAYMENT_STATUSES = [
    "PENDING",
    "PAID",
    "FAILED"
];

// Admin creates a payment record
const createPayment = async (req, res) => {
    try {
        const {
            orderId,
            amount,
            method,
            status = "PENDING",
            transactionReference,
            notes
        } = req.body || {};

        const parsedOrderId = Number(orderId);

        if (
            !Number.isSafeInteger(parsedOrderId) ||
            parsedOrderId <= 0
        ) {
            return res.status(400).json({
                message: "Valid order ID is required"
            });
        }

        if (
            !Number.isSafeInteger(amount) ||
            amount <= 0
        ) {
            return res.status(400).json({
                message: "Amount must be a positive integer"
            });
        }

        const normalizedMethod = String(method || "").toUpperCase();
        const normalizedStatus = String(status).toUpperCase();

        if (!PAYMENT_METHODS.includes(normalizedMethod)) {
            return res.status(400).json({
                message: "Invalid payment method"
            });
        }

        if (!PAYMENT_STATUSES.includes(normalizedStatus)) {
            return res.status(400).json({
                message: "Invalid payment status"
            });
        }

        if (
            transactionReference !== undefined &&
            transactionReference !== null &&
            (
                typeof transactionReference !== "string" ||
                transactionReference.trim().length > 150
            )
        ) {
            return res.status(400).json({
                message: "Invalid transaction reference"
            });
        }

        if (
            notes !== undefined &&
            notes !== null &&
            (
                typeof notes !== "string" ||
                notes.length > 500
            )
        ) {
            return res.status(400).json({
                message: "Notes cannot exceed 500 characters"
            });
        }

        const payment = await paymentService.createPayment({
            orderId: parsedOrderId,
            amount,
            method: normalizedMethod,
            status: normalizedStatus,
            transactionReference:
                transactionReference?.trim() || null,
            notes: notes?.trim() || null
        });

        return res.status(201).json({
            message: "Payment record created successfully",
            data: payment
        });

    } catch (error) {
        console.error("CREATE PAYMENT ERROR:", error);

        if (error.message === "ORDER_NOT_FOUND") {
            return res.status(404).json({
                message: "Order not found"
            });
        }

        if (error.message === "ORDER_CANCELLED") {
            return res.status(400).json({
                message: "Cannot record payment for a cancelled order"
            });
        }

        if (error.message === "PAYMENT_EXCEEDS_BALANCE") {
            return res.status(400).json({
                message: "Payment exceeds the remaining order balance"
            });
        }

        if (error.code === "P2002") {
            return res.status(409).json({
                message: "Transaction reference already exists"
            });
        }

        return res.status(500).json({
            message: "Failed to create payment record"
        });
    }
};


// Admin updates payment status
const updatePaymentStatus = async (req, res) => {
    try {
        const paymentId = Number(req.params.id);
        const newStatus = String(req.body?.status || "").toUpperCase();

        if (!Number.isSafeInteger(paymentId) || paymentId <= 0) {
            return res.status(400).json({
                message: "Invalid payment ID"
            });
        }

        if (!["PAID", "FAILED"].includes(newStatus)) {
            return res.status(400).json({
                message: "Status must be PAID or FAILED"
            });
        }

        const payment = await paymentService.updatePaymentStatus(
            paymentId,
            newStatus
        );

        return res.status(200).json({
            message: "Payment status updated successfully",
            data: payment
        });

    } catch (error) {
        console.error("UPDATE PAYMENT STATUS ERROR:", error);

        if (error.message === "PAYMENT_NOT_FOUND") {
            return res.status(404).json({
                message: "Payment not found"
            });
        }

        if (error.message === "INVALID_PAYMENT_STATUS_TRANSITION") {
            return res.status(400).json({
                message: "Only PENDING payments can be updated"
            });
        }

        if (error.message === "INVALID_PAYMENT_STATUS") {
            return res.status(400).json({
                message: "Invalid payment status"
            });
        }

        if (error.message === "ORDER_CANCELLED") {
            return res.status(400).json({
                message: "Cannot mark payment as paid for a cancelled order"
            });
        }

        if (error.message === "PAYMENT_EXCEEDS_BALANCE") {
            return res.status(400).json({
                message: "Payment exceeds the remaining order balance"
            });
        }

        if (error.code === "P2034") {
            return res.status(409).json({
                message: "Payment conflict. Please retry the request."
            });
        }

        return res.status(500).json({
            message: "Failed to update payment status"
        });
    }
};


// Admin gets all payment records
const getAdminPayments = async (req, res) => {
    try {
        const pageValue = req.query.page ?? "1";
        const limitValue = req.query.limit ?? "10";

        if (
            !/^\d+$/.test(String(pageValue)) ||
            !/^\d+$/.test(String(limitValue))
        ) {
            return res.status(400).json({
                message: "Page and limit must be positive integers"
            });
        }

        const page = Number(pageValue);
        const limit = Number(limitValue);

        if (
            !Number.isSafeInteger(page) ||
            page < 1 ||
            page > 1000000 ||
            !Number.isSafeInteger(limit) ||
            limit < 1 ||
            limit > 50
        ) {
            return res.status(400).json({
                message: "Invalid pagination values"
            });
        }

        const status = req.query.status
            ? String(req.query.status).toUpperCase()
            : "";

        const method = req.query.method
            ? String(req.query.method).toUpperCase()
            : "";

        if (status && !PAYMENT_STATUSES.includes(status)) {
            return res.status(400).json({
                message: "Invalid payment status filter"
            });
        }

        if (method && !PAYMENT_METHODS.includes(method)) {
            return res.status(400).json({
                message: "Invalid payment method filter"
            });
        }

        const result = await paymentService.getAdminPayments({
            page,
            limit,
            status,
            method
        });

        return res.status(200).json({
            message: "Payments fetched successfully",
            data: result
        });

    } catch (error) {
        console.error("GET ADMIN PAYMENTS ERROR:", error);

        return res.status(500).json({
            message: "Failed to fetch payments"
        });
    }
};

// Admin gets payment history for one order
const getOrderPayments = async (req, res) => {
    try {
        const orderId = Number(req.params.orderId);

        if (
            !Number.isSafeInteger(orderId) ||
            orderId <= 0
        ) {
            return res.status(400).json({
                message: "Invalid order ID"
            });
        }

        const payments = await paymentService.getOrderPayments(orderId);

        return res.status(200).json({
            message: "Order payment history fetched successfully",
            data: payments
        });

    } catch (error) {
        console.error("GET ORDER PAYMENTS ERROR:", error);

        return res.status(500).json({
            message: "Failed to fetch order payment history"
        });
    }
};

module.exports = {
    createPayment,
    getAdminPayments,
    getOrderPayments,
    updatePaymentStatus
};
