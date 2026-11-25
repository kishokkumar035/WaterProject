const prisma = require('./src/config/prisma');

prisma.product.findMany()
    .then(products => {
        console.log("Products:");
        products.forEach(p => console.log(`  id:${p.id} | ${p.name} | price:${p.price} | stock:${p.stock} | available:${p.isAvailable}`));
    })
    .catch(e => console.error("ERROR:", e.message))
    .finally(() => prisma.$disconnect());
