
const orderService = require("../services/orderService");
const { broadcast } = require("../services/notificationService");
const prisma = require("../config/prisma");

const createOrder = async (req, res) => {
    try {
        const { deliveryAddress, items, paymentMethod } = req.body;

        if (
            typeof deliveryAddress !== "string" ||
            !deliveryAddress.trim()
        ) {
            return res.status(400).json({
                message: "Valid delivery address is required"
            });
        }

        if (!Array.isArray(items) || items.length === 0) {
            return res.status(400).json({
                message: "At least one product is required"
            });
        }

        const seenProductIds = new Set();

        for (const item of items) {
            if (
                !Number.isInteger(item.productId) ||
                item.productId <= 0 ||
                !Number.isInteger(item.quantity) ||
                item.quantity <= 0
            ) {
                return res.status(400).json({
                    message: "Each item needs a valid productId and positive quantity"
                });
            }

            if (seenProductIds.has(item.productId)) {
                return res.status(400).json({
                    message: "Duplicate product IDs are not allowed"
                });
            }

            seenProductIds.add(item.productId);
        }

        const order = await orderService.createOrder(
            req.user.userId,
            deliveryAddress.trim(),
            items
        );

        // Create payment record if payment method is provided
        let payment = null;
        const validMethods = ["CASH", "UPI", "CARD", "BANK_TRANSFER"];

        if (paymentMethod && validMethods.includes(paymentMethod.toUpperCase())) {
            const method = paymentMethod.toUpperCase();
            const status = method === "CASH" ? "PENDING" : "PENDING";

            payment = await prisma.payment.create({
                data: {
                    orderId: order.id,
                    amount: order.totalAmount,
                    method,
                    status,
                },
            });
        }

        // Push real-time notification to all connected admin clients
        broadcast("new_order", {
            orderId: order.id,
            totalAmount: order.totalAmount,
            itemCount: order.items.length,
            placedAt: order.createdAt,
            paymentMethod: paymentMethod?.toUpperCase() || "N/A",
            paymentStatus: payment?.status || "N/A",
        });

        return res.status(201).json({
            message: "Order placed successfully",
            data: { ...order, payment },
        });

    } catch (error) {
        console.error("CREATE ORDER ERROR:", error);

        if (error.message.startsWith("PRODUCT_NOT_AVAILABLE:")) {
            return res.status(400).json({
                message: "Product is unavailable"
            });
        }

        if (error.message.startsWith("INSUFFICIENT_STOCK:")) {
            return res.status(400).json({
                message: "Insufficient stock",
                product: error.message.split(":")[1]
            });
        }

        return res.status(500).json({
            message: "Failed to place order"
        });
    }
};

const getOrderById = async (req, res) => {
    try {
        const orderId = Number(req.params.id);

        if (!Number.isSafeInteger(orderId) || orderId <= 0) {
            return res.status(400).json({
                message: "Invalid order ID"
            });
        }

        const order = await orderService.getOrderById(
            orderId,
            req.user.userId
        );

        if (!order) {
            return res.status(404).json({
                message: "Order not found"
            });
        }

        return res.status(200).json({
            message: "Order details fetched successfully",
            data: order
        });

    } catch (error) {
        console.error("GET ORDER ERROR:", error);

        return res.status(500).json({
            message: "Failed to fetch order details"
        });
    }
};

const getMyOrders = async (req, res) => {
    try {
        const orders = await orderService.getMyOrders(
            req.user.userId
        );

        return res.status(200).json({
            message: "Orders fetched successfully",
            count: orders.length,
            data: orders
        });

    } catch (error) {
        console.error("GET MY ORDERS ERROR:", error);

        return res.status(500).json({
            message: "Failed to fetch orders"
        });
    }
};

const getAllOrders = async (req, res) => {
    try {
        const orders = await orderService.getAllOrders();

        return res.status(200).json({
            message: "All orders fetched successfully",
            count: orders.length,
            data: orders
        });

    } catch (error) {
        console.error("GET ALL ORDERS ERROR:", error);

        return res.status(500).json({
            message: "Failed to fetch orders"
        });
    }
};

// admin all order 

const getAdminOrders = async (req, res) => {
    try {
        const page = Math.max(
            1,
            parseInt(req.query.page, 10) || 1
        );

        const limit = Math.min(
            50,
            Math.max(1, parseInt(req.query.limit, 10) || 10)
        );

        const status = req.query.status
            ? String(req.query.status).toUpperCase()
            : "";

        const search = String(req.query.search || "").trim();

        const allowedStatuses = [
            "PENDING",
            "CONFIRMED",
            "OUT_FOR_DELIVERY",
            "DELIVERED",
            "CANCELLED"
        ];

        if (status && !allowedStatuses.includes(status)) {
            return res.status(400).json({
                message: "Invalid order status filter"
            });
        }

        if (search.length > 100) {
            return res.status(400).json({
                message: "Search text cannot exceed 100 characters"
            });
        }

        const result = await orderService.getAdminOrders({
            page,
            limit,
            status,
            search
        });

        return res.status(200).json({
            message: "Admin orders fetched successfully",
            data: result
        });
    } catch (error) {
        console.error("ADMIN GET ORDERS ERROR:", error);

        return res.status(500).json({
            message: "Failed to fetch orders"
        });
    }
};

const getAdminOrderById = async (req, res) => {
    try {
        const orderId = Number(req.params.id);

        if (!Number.isSafeInteger(orderId) || orderId <= 0) {
            return res.status(400).json({
                message: "Invalid order ID"
            });
        }

        const order = await orderService.getAdminOrderById(orderId);

        if (!order) {
            return res.status(404).json({
                message: "Order not found"
            });
        }

        return res.status(200).json({
            message: "Admin order details fetched successfully",
            data: order
        });
    } catch (error) {
        console.error("ADMIN GET ORDER DETAILS ERROR:", error);

        return res.status(500).json({
            message: "Failed to fetch order details"
        });
    }
};


const updateOrderStatus = async (req, res) => {
    try {
        const orderId = Number(req.params.id);
        const { status } = req.body;

        const allowedStatuses = [
            "PENDING",
            "CONFIRMED",
            "OUT_FOR_DELIVERY",
            "DELIVERED",
            "CANCELLED"
        ];

        if (!Number.isInteger(orderId) || orderId <= 0) {
            return res.status(400).json({
                message: "Invalid order ID"
            });
        }

        if (!allowedStatuses.includes(status)) {
            return res.status(400).json({
                message: "Invalid order status"
            });
        }

        const order = await orderService.updateOrderStatus(
            orderId,
            status
        );

        return res.status(200).json({
            message: "Order status updated successfully",
            data: order
        });

    } catch (error) {
        console.error("UPDATE ORDER STATUS ERROR:", error);

        if (error.message === "INVALID_STATUS_TRANSITION") {
            return res.status(400).json({
                message: "Invalid order status transition"
            });
        }

        if (error.message === "ORDER_NOT_FOUND" || error.code === "P2025") {
            return res.status(404).json({
                message: "Order not found"
            });
        }

        if (error.message === "ORDER_ALREADY_CANCELLED") {
            return res.status(400).json({
                message: "This order is already cancelled"
            });
        }

        if (error.message === "DELIVERED_ORDER_CANNOT_BE_CANCELLED") {
            return res.status(400).json({
                message: "Delivered orders cannot be cancelled"
            });
        }

        if (error.message === "ORDER_STATUS_CHANGED") {
            return res.status(409).json({
                message: "Order status changed by another request. Refresh and try again."
            });
        }

        return res.status(500).json({
            message: "Failed to update order status"
        });
    }

};

module.exports = {
    createOrder,
    getOrderById,
    getMyOrders,
    getAllOrders,
    getAdminOrders,
    getAdminOrderById,
    updateOrderStatus
};