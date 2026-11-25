const prisma = require("./src/config/prisma");

async function makeAdmin() {
    try {
        const user = await prisma.user.update({
            where: {
                email: "kishok035@example.com"
            },
            data: {
                role: "ADMIN"
            }
        });
        console.log("Account updated:", {
            id: user.id,
            email: user.email,
            role: user.role
        });
    } catch (error) {
        console.error("Error:", error.message);
    } finally {
        await prisma.$disconnect();
    }
}

makeAdmin();
