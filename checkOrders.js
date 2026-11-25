const prisma = require("./src/config/prisma");

async function checkDatabase() {
    try {
        const orders = await prisma.order.findMany({
            include: {
                user: {
                    select: {
                        id: true,
                        name: true,
                        email: true
                    }
                },
                items: true
            }
        });

        console.log("TOTAL ORDERS:", orders.length);

        console.dir(orders, {
            depth: null,
            colors: true
        });

    } catch (error) {
        console.error(error);
    } finally {
        await prisma.$disconnect();
    }
}

checkDatabase();