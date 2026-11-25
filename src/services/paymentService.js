const prisma = require("../config/prisma");

// Create a payment record for an order
const createPayment = async ({
    orderId,
    amount,
    method,
    status,
    transactionReference,
    notes
    }) => {
    return await prisma.$transaction(async (tx) => {
        const order = await tx.order.findUnique({
            where: { id: orderId }
        });

        if (!order) {
            throw new Error("ORDER_NOT_FOUND");
        }

        if (order.status === "CANCELLED") {
            throw new Error("ORDER_CANCELLED");
        }

        // Check total amount already successfully paid
        const paidPayments = await tx.payment.aggregate({
            where: {
                orderId,
                status: "PAID"
            },
            _sum: {
                amount: true
            }
        });

        const totalPaid = paidPayments._sum.amount || 0;
        const remainingAmount = order.totalAmount - totalPaid;

        if (amount > remainingAmount) {
            throw new Error("PAYMENT_EXCEEDS_BALANCE");
        }

        return await tx.payment.create({
            data: {
                orderId,
                amount,
                method,
                status,
                transactionReference:
                    transactionReference || null,
                paidAt: status === "PAID" ? new Date() : null,
                notes: notes || null
            },
            include: {
                order: {
                    select: {
                        id: true,
                        totalAmount: true,
                        status: true
                    }
                }
            }
        });
    });
};


// Update payment status
const updatePaymentStatus = async (paymentId, newStatus) => {
    return await prisma.$transaction(async (tx) => {
        const payment = await tx.payment.findUnique({
            where: { id: paymentId },
            include: {
                order: true
            }
        });

        if (!payment) {
            throw new Error("PAYMENT_NOT_FOUND");
        }

        if (payment.status !== "PENDING") {
            throw new Error("INVALID_PAYMENT_STATUS_TRANSITION");
        }

        if (!["PAID", "FAILED"].includes(newStatus)) {
            throw new Error("INVALID_PAYMENT_STATUS");
        }

        if (payment.order.status === "CANCELLED") {
            throw new Error("ORDER_CANCELLED");
        }

        // Check remaining balance before marking as PAID
        if (newStatus === "PAID") {
            const paidPayments = await tx.payment.aggregate({
                where: {
                    orderId: payment.orderId,
                    status: "PAID"
                },
                _sum: {
                    amount: true
                }
            });

            const totalPaid = paidPayments._sum.amount || 0;
            const remainingAmount =
                payment.order.totalAmount - totalPaid;

            if (payment.amount > remainingAmount) {
                throw new Error("PAYMENT_EXCEEDS_BALANCE");
            }
        }

        return await tx.payment.update({
            where: { id: paymentId },
            data: {
                status: newStatus,
                paidAt: newStatus === "PAID" ? new Date() : null
            },
            include: {
                order: {
                    select: {
                        id: true,
                        totalAmount: true,
                        status: true
                    }
                }
            }
        });
    }, {
        isolationLevel: "Serializable"
    });
};


// Get all payment records
const getAdminPayments = async ({
    page,
    limit,
    status,
    method
}) => {
    const where = {};

    if (status) {
        where.status = status;
    }

    if (method) {
        where.method = method;
    }

    const [payments, totalPayments] = await prisma.$transaction([
        prisma.payment.findMany({
            where,
            skip: (page - 1) * limit,
            take: limit,
            orderBy: {
                createdAt: "desc"
            },
            include: {
                order: {
                    select: {
                        id: true,
                        totalAmount: true,
                        status: true,
                        user: {
                            select: {
                                id: true,
                                name: true,
                                email: true,
                                phone: true
                            }
                        }
                    }
                }
            }
        }),
        prisma.payment.count({ where })
    ]);

    return {
        payments,
        pagination: {
            totalPayments,
            currentPage: page,
            totalPages: Math.ceil(totalPayments / limit),
            limit
        }
    };
};

// Get payment history for one order
const getOrderPayments = async (orderId) => {
    return await prisma.payment.findMany({
        where: { orderId },
        orderBy: {
            createdAt: "desc"
        }
    });
};

module.exports = {
    createPayment,
    getAdminPayments,
    getOrderPayments,
    updatePaymentStatus
};
