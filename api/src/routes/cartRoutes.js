// RUTAS DEL CARRITO. Todas llevan protect: sin access token no se puede usar
// el carrito (cada usuario tiene el suyo y lo sacamos del token)

// Importamos Express y creamos un router solo para el carrito
const express = require("express");
const router = express.Router();
// Importamos el controlador y el middleware que comprueba el access token
const cartController = require("../controllers/cartController");
const protect = require("../middleware/authMiddleware");

// Todas estas rutas empiezan por /api/cart (se monta en index.js)

// GET /api/cart → ver mi carrito
router.get("/", protect, cartController.getCart);
// POST /api/cart → añadir un producto (body: productId y quantity)
router.post("/", protect, cartController.addToCart);
// DELETE /api/cart/:productId → quitar un producto
router.delete("/:productId", protect, cartController.removeFromCart);
// DELETE /api/cart → vaciar el carrito
router.delete("/", protect, cartController.clearCart);

// Exportamos el router para montarlo en index.js
module.exports = router;
