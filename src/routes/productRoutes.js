// const express = require("express");

// const router = express.Router();

// const productController = require("../controllers/productController");

// // GET ALL PRODUCTS
// router.get("/", productController.getAllProducts);

// // GET PRODUCT BY ID
// router.get("/:id", productController.getProductById);

// // CREATE PRODUCT
// router.post("/", productController.createProduct);

// // UPDATE PRODUCT
// router.put("/:id", productController.updateProduct);

// // DELETE PRODUCT
// router.delete("/:id", productController.deleteProduct);

// module.exports = router;


const express = require("express");
const router = express.Router();

const productController = require("../controllers/productController");
const authenticateToken = require("../middleware/authMiddleware");
const adminMiddleware = require("../middleware/adminMiddleware");

// Public product catalogue
router.get("/", productController.getAllProducts);
router.get("/:id", productController.getProductById);

// Admin-only product management
router.post(
    "/",
    authenticateToken,
    adminMiddleware,
    productController.createProduct
);

router.put(
    "/:id",
    authenticateToken,
    adminMiddleware,
    productController.updateProduct
);

router.delete(
    "/:id",
    authenticateToken,
    adminMiddleware,
    productController.deleteProduct
);

module.exports = router;
