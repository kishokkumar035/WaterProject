const prisma = require("../config/prisma");


const createOrder = async (userId, deliveryAddress, items) => {
    return await prisma.$transaction(async (tx) => {
        let totalAmount = 0;
        const orderItems = [];

        for (const item of items) {
            const product = await tx.product.findUnique({
                where: { id: item.productId }
            });

            if (!product || !product.isAvailable) {
                throw new Error(
                    `PRODUCT_NOT_AVAILABLE:${item.productId}`
                );
            }

            // Atomically check and deduct stock
            const stockUpdate = await tx.product.updateMany({
                where: {
                    id: product.id,
                    isAvailable: true,
                    stock: {
                        gte: item.quantity
                    }
                },
                data: {
                    stock: {
                        decrement: item.quantity
                    }
                }
            });

            if (stockUpdate.count !== 1) {
                throw new Error(
                    `INSUFFICIENT_STOCK:${product.name}`
                );
            }

            // Calculate order amount using database price
            const lineTotal = product.price * item.quantity;
            totalAmount += lineTotal;

            orderItems.push({
                productId: product.id,
                quantity: item.quantity,
                unitPrice: product.price,
                lineTotal
            });
        }

        return await tx.order.create({
            data: {
                userId,
                deliveryAddress,
                totalAmount,
                items: {
                    create: orderItems
                }
            },
            include: {
                items: {
                    include: {
                        product: true
                    }
                }
            }
        });
    });
};


const getOrderById = async (orderId, userId) => {
    return await prisma.order.findFirst({
        where: {
            id: orderId,
            userId: userId
        },
        include: {
            items: {
                include: {
                    product: true
                }
            }
        }
    });
};

const getMyOrders = async (userId) => {
    return await prisma.order.findMany({
        where: {
            userId: userId
        },
        include: {
            items: {
                include: {
                    product: true
                }
            }
        },
        orderBy: {
            createdAt: "desc"
        }
    });
};

const getAllOrders = async () => {
    return await prisma.order.findMany({
        include: {
            user: {
                select: {
                    id: true,
                    name: true,
                    email: true,
                    phone: true
                }
            },
            items: {
                include: {
                    product: true
                }
            }
        },
        orderBy: {
            createdAt: "desc"
        }
    });
};


const getAdminOrders = async ({ page, limit, status, search }) => {
    const where = {};

    if (status) {
        where.status = status;
    }

    if (search) {
        const searchConditions = [
            { user: { name: { contains: search, mode: "insensitive" } } },
            { user: { email: { contains: search, mode: "insensitive" } } },
            { user: { phone: { contains: search, mode: "insensitive" } } }
        ];

        // Also search by exact numeric order ID
        if (/^\d+$/.test(search)) {
            const orderId = Number(search);

            if (Number.isSafeInteger(orderId)) {
                searchConditions.push({ id: orderId });
            }
        }

        where.OR = searchConditions;
    }

    const [orders, totalOrders] = await prisma.$transaction([
        prisma.order.findMany({
            where,
            skip: (page - 1) * limit,
            take: limit,
            orderBy: { createdAt: "desc" },
            include: {
                user: {
                    select: {
                        id: true,
                        name: true,
                        email: true,
                        phone: true
                    }
                },
                items: {
                    include: {
                        product: {
                            select: {
                                id: true,
                                name: true
                            }
                        }
                    }
                }
            }
        }),
        prisma.order.count({ where })
    ]);

    return {
        orders,
        pagination: {
            totalOrders,
            currentPage: page,
            totalPages: Math.ceil(totalOrders / limit),
            limit
        }
    };
};

const getAdminOrderById = async (orderId) => {
    return await prisma.order.findUnique({
        where: { id: orderId },
        include: {
            user: {
                select: {
                    id: true,
                    name: true,
                    email: true,
                    phone: true,
                    address: true
                }
            },
            items: {
                include: {
                    product: {
                        select: {
                            id: true,
                            name: true,
                            price: true
                        }
                    }
                }
            }
        }
    });
};


const updateOrderStatus = async (orderId, status) => {
    return await prisma.$transaction(async (tx) => {
        const order = await tx.order.findUnique({
            where: { id: orderId },
            include: { items: true }
        });

        if (!order) {
            throw new Error("ORDER_NOT_FOUND");
        }

        const allowedTransitions = {
            PENDING: ["CONFIRMED", "CANCELLED"],
            CONFIRMED: ["OUT_FOR_DELIVERY", "CANCELLED"],
            OUT_FOR_DELIVERY: ["DELIVERED"],
            DELIVERED: [],
            CANCELLED: []
        };

        if (order.status === "CANCELLED") {
            throw new Error("ORDER_ALREADY_CANCELLED");
        }

        if (
            order.status === "DELIVERED" &&
            status === "CANCELLED"
        ) {
            throw new Error("DELIVERED_ORDER_CANNOT_BE_CANCELLED");
        }

        const allowed = allowedTransitions[order.status] || [];

        if (!allowed.includes(status)) {
            throw new Error("INVALID_STATUS_TRANSITION");
        }

        // Update only if the status has not changed.
        const updated = await tx.order.updateMany({
            where: {
                id: orderId,
                status: order.status
            },
            data: {
                status
            }
        });

        if (updated.count !== 1) {
            throw new Error("ORDER_STATUS_CHANGED");
        }

        // Restore stock only after successfully claiming cancellation.
        if (status === "CANCELLED") {
            for (const item of order.items) {
                await tx.product.update({
                    where: { id: item.productId },
                    data: {
                        stock: {
                            increment: item.quantity
                        }
                    }
                });
            }
        }

        return await tx.order.findUnique({
            where: { id: orderId }
        });
    });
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
