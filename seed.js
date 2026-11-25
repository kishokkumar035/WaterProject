const prisma = require("./src/config/prisma");
const bcrypt = require("bcrypt");

async function seed() {
    try {
        // Delete all orders and users first
        console.log("Deleting existing data...");
        await prisma.orderItem.deleteMany();
        await prisma.order.deleteMany();
        await prisma.user.deleteMany();

        console.log("Creating fresh users...");

        // Create customer
        const customerPassword = await bcrypt.hash("customer123", 12);
        const customer = await prisma.user.create({
            data: {
                name: "Test Customer",
                email: "customer@example.com",
                password: customerPassword,
                phone: "9876543210",
                address: "Vallioor, Tirunelveli",
                role: "CUSTOMER"
            }
        });

        // Create admin
        const adminPassword = await bcrypt.hash("admin123", 12);
        const admin = await prisma.user.create({
            data: {
                name: "Kishok Admin",
                email: "kishok035@example.com",
                password: adminPassword,
                phone: "9876543211",
                address: "Tirunelveli",
                role: "ADMIN"
            }
        });

        console.log("✅ Customer created:", { id: customer.id, email: customer.email, role: customer.role });
        console.log("✅ Admin created:   ", { id: admin.id, email: admin.email, role: admin.role });
        console.log("\n--- Login credentials ---");
        console.log("Customer → email: customer@example.com  | password: customer123");
        console.log("Admin    → email: kishok035@example.com | password: admin123");

    } catch (error) {
        console.error("Error:", error.message);
    } finally {
        await prisma.$disconnect();
    }
}

seed();
