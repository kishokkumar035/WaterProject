const prisma = require("../config/prisma");

// GET ALL PRODUCTS
const getAllProducts = async () => {
    return await prisma.product.findMany({
        orderBy: {
            id: "asc",
        },
    });
};

// GET PRODUCT BY ID
const getProductById = async (id) => {
    return await prisma.product.findUnique({
        where: {
            id: Number(id),
        },
    });
};

// CREATE PRODUCT
const createProduct = async (productData) => {
    return await prisma.product.create({
        data: {
            name: productData.name,
            price: productData.price,
            stock: productData.stock,
        },
    });
};

// UPDATE PRODUCT
const updateProduct = async (id, productData) => {
    return await prisma.product.update({
        where: {
            id: Number(id),
        },
        data: productData,
    });
};

// DELETE PRODUCT
const deleteProduct = async (id) => {
    return await prisma.product.delete({
        where: {
            id: Number(id),
        },
    });
};

module.exports = {
    getAllProducts,
    getProductById,
    createProduct,
    updateProduct,
    deleteProduct,
};