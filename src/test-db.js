
require("dotenv").config();

const prisma = require("./config/prisma");

async function testDatabase() {
    try {
        await prisma.$connect();

        console.log("Database connected successfully!");

        const products = await prisma.product.findMany();

        console.log("Products fetched successfully!");
        console.log(products);

    } catch (error) {
        console.error("Database test failed:");
        console.error(error);
    } finally {
        await prisma.$disconnect();
    }
}

testDatabase();
