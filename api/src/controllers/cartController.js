// CONTROLADOR DEL CARRITO: recibe la peticion, llama al servicio y responde.
// Todas las rutas del carrito estan protegidas: el middleware protect ya ha
// comprobado el token y nos ha dejado el usuario en req.user (req.user.id)

// Importamos el servicio del carrito
const cartService = require("../services/cartService");

// GET /api/cart → ver mi carrito
const getCart = async (req, res, next) => {
  try {
    const cart = await cartService.getCart(req.user.id);
    res.status(200).json({ success: true, data: cart });
  } catch (error) {
    next(error);
  }
};

// POST /api/cart → añadir un producto. Body: { "productId": "...", "quantity": 1 }
const addToCart = async (req, res, next) => {
  try {
    const productId = req.body.productId;
    // Si no nos dicen la cantidad, añadimos 1
    let quantity = 1;
    if (req.body.quantity) {
      quantity = req.body.quantity;
    }
    const cart = await cartService.addToCart(req.user.id, productId, quantity);
    res.status(200).json({ success: true, data: cart });
  } catch (error) {
    // Si no hay stock, el servicio lanza un error 400 NO_STOCK y va al errorHandler
    next(error);
  }
};

// DELETE /api/cart/:productId → quitar un producto del carrito
const removeFromCart = async (req, res, next) => {
  try {
    const cart = await cartService.removeFromCart(req.user.id, req.params.productId);
    res.status(200).json({ success: true, data: cart });
  } catch (error) {
    next(error);
  }
};

// DELETE /api/cart → vaciar el carrito
const clearCart = async (req, res, next) => {
  try {
    const cart = await cartService.clearCart(req.user.id);
    res.status(200).json({ success: true, data: cart });
  } catch (error) {
    next(error);
  }
};

// Exportamos las 4 funciones para usarlas en las rutas
module.exports = {
  getCart,
  addToCart,
  removeFromCart,
  clearCart,
};
