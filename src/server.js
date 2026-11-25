// const app = require("./app");

// const PORT = process.env.PORT || 3000;

// app.listen(PORT, () => {
//     console.log(`Server running on port ${PORT}`);
// });

const prisma = require("./config/prisma");
const app = require("./app");

const PORT = 3000;

async function startServer() {
    try {
        const result = await prisma.$queryRaw`
            SELECT current_database() AS database,
                   current_user AS username
        `;

        console.log("Connected Database:", result);

        app.listen(PORT, () => {
            console.log(`Server running on port ${PORT}`);
        });

    } catch (error) {
        console.error("Database connection failed:", error);
        process.exit(1);
    }
}

startServer();