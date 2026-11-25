const productService = require("../services/productService");

// GET ALL PRODUCTS
const getAllProducts = async (req, res) => {
    try {
        const products = await productService.getAllProducts();

        res.status(200).json({
            message: "Products fetched successfully",
            count: products.length,
            data: products,
        });

    } catch (error) {
        console.error("GET PRODUCTS ERROR:", error);

        res.status(500).json({
            message: "Failed to fetch products",
            error: error.message,
        });
    }
};

// GET PRODUCT BY ID
const getProductById = async (req, res) => {
    try {
        const product = await productService.getProductById(req.params.id);

        if (!product) {
            return res.status(404).json({
                message: "Product not found",
            });
        }

        res.status(200).json({
            message: "Product fetched successfully",
            data: product,
        });

    } catch (error) {
        console.error("GET PRODUCT ERROR:", error);

        res.status(500).json({
            message: "Failed to fetch product",
            error: error.message,
        });
    }
};

// CREATE PRODUCT
const createProduct = async (req, res) => {
    try {
        const { name, price, stock } = req.body;

        if (!name || !Number.isInteger(price) || price <= 0 ||
            !Number.isInteger(stock) || stock < 0) {
            return res.status(400).json({
                message: "Provide a valid name, positive integer price and non-negative integer stock",
            });
        }

        const product = await productService.createProduct({
            name,
            price,
            stock,
        });

        res.status(201).json({
            message: "Product created successfully",
            data: product,
        });

    } catch (error) {
        console.error("CREATE PRODUCT ERROR:", error);

        res.status(500).json({
            message: "Failed to create product",
            error: error.message,
        });
    }
};

// UPDATE PRODUCT
const updateProduct = async (req, res) => {
    try {
        const id = Number(req.params.id);

        if (!Number.isInteger(id) || id <= 0) {
            return res.status(400).json({
                message: "Invalid product ID",
            });
        }

        const { name, price, stock, isAvailable } = req.body;

        const data = {};

        if (name !== undefined) data.name = name;
        if (price !== undefined) data.price = price;
        if (stock !== undefined) data.stock = stock;
        if (isAvailable !== undefined) data.isAvailable = isAvailable;

        if (Object.keys(data).length === 0) {
            return res.status(400).json({
                message: "Provide at least one field to update",
            });
        }

        if (data.name !== undefined &&
            (typeof data.name !== "string" || !data.name.trim())) {
            return res.status(400).json({
                message: "Invalid product name",
            });
        }

        if (data.price !== undefined &&
            (!Number.isInteger(data.price) || data.price <= 0)) {
            return res.status(400).json({
                message: "Price must be a positive integer",
            });
        }

        if (data.stock !== undefined &&
            (!Number.isInteger(data.stock) || data.stock < 0)) {
            return res.status(400).json({
                message: "Stock must be a non-negative integer",
            });
        }

        if (data.isAvailable !== undefined &&
            typeof data.isAvailable !== "boolean") {
            return res.status(400).json({
                message: "isAvailable must be true or false",
            });
        }

        const product = await productService.updateProduct(id, data);

        res.status(200).json({
            message: "Product updated successfully",
            data: product,
        });

    } catch (error) {
        console.error("UPDATE PRODUCT ERROR:", error);

        if (error.code === "P2025") {
            return res.status(404).json({
                message: "Product not found",
            });
        }

        res.status(500).json({
            message: "Failed to update product",
            error: error.message,
        });
    }
};

// DELETE PRODUCT
const deleteProduct = async (req, res) => {
    try {
        const id = Number(req.params.id);

        if (!Number.isInteger(id) || id <= 0) {
            return res.status(400).json({
                message: "Invalid product ID",
            });
        }

        const product = await productService.deleteProduct(id);

        res.status(200).json({
            message: "Product deleted successfully",
            data: product,
        });

    } catch (error) {
        console.error("DELETE PRODUCT ERROR:", error);

        if (error.code === "P2025") {
            return res.status(404).json({
                message: "Product not found",
            });
        }

        res.status(500).json({
            message: "Failed to delete product",
            error: error.message,
        });
    }
};

module.exports = {
    getAllProducts,
    getProductById,
    createProduct,
    updateProduct,
    deleteProduct,
};