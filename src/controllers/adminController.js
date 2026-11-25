
const prisma = require("../config/prisma");

const LOW_STOCK_LIMIT = 5;

// ADMIN DASHBOARD

const getDashboard = async (req, res) => {
    try {
        const [
            totalCustomers,
            totalProducts,
            totalOrders,
            pendingOrders,
            deliveredOrders,
            deliveredRevenue,
            lowStockProducts,
            recentOrders,
            paidPayments,
            pendingPayments,
            failedPayments,
            outstandingOrders,
            paidMethodBreakdown
        ] = await Promise.all([
            prisma.user.count({
                where: { role: "CUSTOMER" }
            }),

            prisma.product.count(),

            prisma.order.count(),

            prisma.order.count({
                where: { status: "PENDING" }
            }),

            prisma.order.count({
                where: { status: "DELIVERED" }
            }),

            prisma.order.aggregate({
                where: { status: "DELIVERED" },
                _sum: { totalAmount: true }
            }),

            prisma.product.findMany({
                where: {
                    isAvailable: true,
                    stock: { lte: LOW_STOCK_LIMIT }
                },
                orderBy: { stock: "asc" },
                select: {
                    id: true,
                    name: true,
                    price: true,
                    stock: true
                }
            }),

            prisma.order.findMany({
                take: 10,
                orderBy: { createdAt: "desc" },
                include: {
                    user: {
                        select: {
                            id: true,
                            name: true,
                            phone: true
                        }
                    },
                    items: {
                        select: {
                            quantity: true,
                            unitPrice: true,
                            lineTotal: true,
                            product: {
                                select: { name: true }
                            }
                        }
                    }
                }
            }),

            // Successfully collected payments
            prisma.payment.aggregate({
                where: {
                    status: "PAID",
                    order: {
                        status: { not: "CANCELLED" }
                    }
                },
                _sum: { amount: true },
                _count: { _all: true }
            }),

            // Payments awaiting confirmation
            prisma.payment.aggregate({
                where: { status: "PENDING" },
                _sum: { amount: true },
                _count: { _all: true }
            }),

            // Failed payment attempts
            prisma.payment.count({
                where: { status: "FAILED" }
            }),

            // Total value of non-cancelled orders
            prisma.order.aggregate({
                where: {
                    status: { not: "CANCELLED" }
                },
                _sum: { totalAmount: true }
            }),

            // Collection grouped by payment method
            prisma.payment.groupBy({
                by: ["method"],
                where: {
                    status: "PAID",
                    order: {
                        status: { not: "CANCELLED" }
                    }
                },
                _sum: { amount: true }
            })
        ]);

        const totalCollected =
            paidPayments._sum.amount || 0;

        const totalOrderValue =
            outstandingOrders._sum.totalAmount || 0;

        const outstandingBalance = Math.max(
            0,
            totalOrderValue - totalCollected
        );

        const paymentMethodBreakdown =
            paidMethodBreakdown.map((item) => ({
                method: item.method,
                amount: item._sum.amount || 0
            }));

        return res.status(200).json({
            message: "Dashboard data fetched successfully",

            data: {
                stats: {
                    totalCustomers,
                    totalProducts,
                    totalOrders,
                    pendingOrders,
                    deliveredOrders,

                    // Delivered order value, not actual collections
                    deliveredRevenue:
                        deliveredRevenue._sum.totalAmount || 0,

                    totalCollected,
                    totalPaidTransactions:
                        paidPayments._count._all,

                    pendingPaymentAmount:
                        pendingPayments._sum.amount || 0,

                    pendingPaymentCount:
                        pendingPayments._count._all,

                    failedPaymentCount: failedPayments,

                    outstandingBalance
                },

                paymentMethodBreakdown,

                lowStockLimit: LOW_STOCK_LIMIT,
                lowStockProducts,
                recentOrders
            }
        });

    } catch (error) {
        console.error("ADMIN DASHBOARD ERROR:", error);

        return res.status(500).json({
            message: "Failed to fetch dashboard data"
        });
    }
};


// GET ALL CUSTOMERS + SEARCH + PAGINATION
const getAllCustomers = async (req, res) => {
    try {
        const page = Math.max(1, parseInt(req.query.page, 10) || 1);
        const limit = Math.min(
            50,
            Math.max(1, parseInt(req.query.limit, 10) || 10)
        );

        const search = (req.query.search || "").trim();

        if (search.length > 100) {
            return res.status(400).json({
                message: "Search text cannot exceed 100 characters"
            });
        }

        const where = {
            role: "CUSTOMER",
            ...(search && {
                OR: [
                    { name: { contains: search, mode: "insensitive" } },
                    { email: { contains: search, mode: "insensitive" } },
                    { phone: { contains: search, mode: "insensitive" } }
                ]
            })
        };

        const [customers, totalCustomers] = await Promise.all([
            prisma.user.findMany({
                where,
                skip: (page - 1) * limit,
                take: limit,
                orderBy: { createdAt: "desc" },
                select: {
                    id: true,
                    name: true,
                    email: true,
                    phone: true,
                    address: true,
                    createdAt: true,
                    _count: {
                        select: { orders: true }
                    }
                }
            }),
            prisma.user.count({ where })
        ]);

        return res.status(200).json({
            message: "Customers fetched successfully",
            data: {
                customers,
                pagination: {
                    totalCustomers,
                    currentPage: page,
                    totalPages: Math.ceil(totalCustomers / limit),
                    limit
                }
            }
        });
    } catch (error) {
        console.error("GET CUSTOMERS ERROR:", error);
        return res.status(500).json({
            message: "Failed to fetch customers"
        });
    }
};

// GET CUSTOMER DETAILS + RECENT ORDERS
const getCustomerById = async (req, res) => {
    try {
        const customerId = Number(req.params.id);

        if (!Number.isSafeInteger(customerId) || customerId <= 0) {
            return res.status(400).json({
                message: "Invalid customer ID"
            });
        }

        const customer = await prisma.user.findFirst({
            where: {
                id: customerId,
                role: "CUSTOMER"
            },
            select: {
                id: true,
                name: true,
                email: true,
                phone: true,
                address: true,
                createdAt: true,
                orders: {
                    take: 10,
                    orderBy: { createdAt: "desc" },
                    include: {
                        items: {
                            include: {
                                product: {
                                    select: { id: true, name: true }
                                }
                            }
                        }
                    }
                },
                _count: {
                    select: { orders: true }
                }
            }
        });

        if (!customer) {
            return res.status(404).json({
                message: "Customer not found"
            });
        }

        const deliveredRevenue = await prisma.order.aggregate({
            where: {
                userId: customerId,
                status: "DELIVERED"
            },
            _sum: { totalAmount: true }
        });

        return res.status(200).json({
            message: "Customer details fetched successfully",
            data: {
                customer,
                deliveredRevenue: deliveredRevenue._sum.totalAmount || 0
            }
        });
    } catch (error) {
        console.error("GET CUSTOMER DETAILS ERROR:", error);
        return res.status(500).json({
            message: "Failed to fetch customer details"
        });
    }
};


// SALES REPORTS
const getSalesReport = async (req, res) => {
    try {
        const period = (req.query.period || "daily").toLowerCase();

        if (!["daily", "monthly"].includes(period)) {
            return res.status(400).json({
                message: "Period must be daily or monthly"
            });
        }

        const now = new Date();

        const from = req.query.from
            ? new Date(req.query.from)
            : new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), 1));

        const to = req.query.to
            ? new Date(req.query.to)
            : now;

        if (
            Number.isNaN(from.getTime()) ||
            Number.isNaN(to.getTime()) ||
            from > to
        ) {
            return res.status(400).json({
                message: "Invalid date range"
            });
        }

        // Prevent unnecessarily large reports
        if (to - from > 366 * 24 * 60 * 60 * 1000) {
            return res.status(400).json({
                message: "Date range cannot exceed 366 days"
            });
        }


        const [
            orders,
            payments,
            outstandingOrderValue,
            allPaidPayments
        ] = await Promise.all([
            prisma.order.findMany({
                where: {
                    createdAt: {
                        gte: from,
                        lte: to
                    },
                    status: {
                        not: "CANCELLED"
                    }
                },
                select: {
                    id: true,
                    totalAmount: true,
                    status: true,
                    createdAt: true
                },
                orderBy: {
                    createdAt: "asc"
                }
            }),

            prisma.payment.findMany({
                where: {
                    status: "PAID",
                    paidAt: {
                        gte: from,
                        lte: to
                    },
                    order: {
                        status: {
                            not: "CANCELLED"
                        }
                    }
                },
                select: {
                    amount: true,
                    method: true,
                    paidAt: true
                },
                orderBy: {
                    paidAt: "asc"
                }
            }),

            // All-time value of non-cancelled orders
            prisma.order.aggregate({
                where: {
                    status: {
                        not: "CANCELLED"
                    }
                },
                _sum: {
                    totalAmount: true
                }
            }),

            // All-time successful payments
            prisma.payment.aggregate({
                where: {
                    status: "PAID",
                    order: {
                        status: {
                            not: "CANCELLED"
                        }
                    }
                },
                _sum: {
                    amount: true
                }
            })
        ]);


        const reportMap = new Map();

        const getBucketKey = (date) => {
            const d = new Date(date);

            if (period === "monthly") {
                return `${d.getUTCFullYear()}-${String(
                    d.getUTCMonth() + 1
                ).padStart(2, "0")}`;
            }

            return d.toISOString().slice(0, 10);
        };

        const getBucket = (key) => {
            if (!reportMap.has(key)) {
                reportMap.set(key, {
                    period: key,
                    totalOrders: 0,
                    deliveredOrders: 0,
                    orderValue: 0,
                    deliveredOrderValue: 0,
                    totalCollected: 0,
                    paidTransactions: 0
                });
            }

            return reportMap.get(key);
        };

        // Group order statistics by order creation date
        for (const order of orders) {
            const bucket = getBucket(
                getBucketKey(order.createdAt)
            );

            bucket.totalOrders += 1;
            bucket.orderValue += order.totalAmount;

            if (order.status === "DELIVERED") {
                bucket.deliveredOrders += 1;
                bucket.deliveredOrderValue += order.totalAmount;
            }
        }

        // Group collections by actual recorded payment date
        for (const payment of payments) {
            if (!payment.paidAt) continue;

            const bucket = getBucket(
                getBucketKey(payment.paidAt)
            );

            bucket.totalCollected += payment.amount;
            bucket.paidTransactions += 1;
        }

        const report = Array.from(reportMap.values())
            .sort((a, b) => a.period.localeCompare(b.period));

        // Build payment method breakdown from payments array
        const paymentMethodBreakdown = payments.reduce((acc, payment) => {
            const method = payment.method || "UNKNOWN";
            if (!acc[method]) {
                acc[method] = { count: 0, total: 0 };
            }
            acc[method].count += 1;
            acc[method].total += payment.amount;
            return acc;
        }, {});

        const totalOrderValue = outstandingOrderValue._sum.totalAmount || 0;
        const totalCollectedAllTime = allPaidPayments._sum.amount || 0;
        const outstandingBalance = totalOrderValue - totalCollectedAllTime;

        const summary = report.reduce(
            (result, item) => {
                result.totalOrders += item.totalOrders;
                result.deliveredOrders += item.deliveredOrders;
                result.orderValue += item.orderValue;
                result.deliveredOrderValue += item.deliveredOrderValue;
                result.totalCollected += item.totalCollected;
                result.paidTransactions += item.paidTransactions;

                return result;
            },
            {
                totalOrders: 0,
                deliveredOrders: 0,
                orderValue: 0,
                deliveredOrderValue: 0,
                totalCollected: 0,
                paidTransactions: 0
            }
        );

        return res.status(200).json({
            message: "Sales report fetched successfully",
            filters: {
                period,
                from: from.toISOString(),
                to: to.toISOString()
            },
            data: {
                summary,
                report,
                paymentMethodBreakdown,
                financialOverview: {
                    totalOrderValue,
                    totalCollectedAllTime,
                    outstandingBalance
                }
            }
        });

    } catch (error) {
        console.error("SALES REPORT ERROR:", error);

        return res.status(500).json({
            message: "Failed to fetch sales report"
        });
    }
};

module.exports = {
    getDashboard,
    getAllCustomers,
    getCustomerById,
    getSalesReport
};
