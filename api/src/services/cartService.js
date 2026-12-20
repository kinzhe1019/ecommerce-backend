// SERVICIO DEL CARRITO: hace el trabajo con la base de datos (modelos Cart y Product).
// Aqui se comprueba el stock: el frontend pide y el backend decide si se puede

// Importamos los modelos del carrito y del producto
const Cart = require("../models/Cart");
const Product = require("../models/Product");

// Calcula el total del carrito: precio x cantidad de cada producto
// (los productos tienen que venir con populate, si no no tenemos el precio)
const calculateTotal = (cart) => {
  let total = 0;
  for (const item of cart.products) {
    total = total + item.product.price * item.quantity;
  }
  // Redondeamos a 2 decimales (49.99 * 3 da 149.97000000000003)
  cart.total = Math.round(total * 100) / 100;
};

// Obtener el carrito de un usuario. Si todavia no tiene, se crea vacio.
// upsert: true = "si no existe, crealo". returnDocument: "after" = devuelve el carrito
// populate cambia el _id de cada producto por el producto de verdad (nombre, precio, stock...)
const getCart = async (userId) => {
  return await Cart.findOneAndUpdate(
    { user: userId },
    {},
    { upsert: true, returnDocument: "after" },
  ).populate("products.product");
};

// Añadir un producto al carrito (quantity = cuantas unidades se añaden)
const addToCart = async (userId, productId, quantity) => {
  // 1. Buscamos el producto. Si no existe → 404
  const product = await Product.findById(productId);
  if (!product) {
    const error = new Error("Producte no trobat");
    error.status = 404;
    error.code = "NOT_FOUND";
    throw error;
  }

  // 2. Buscamos el carrito y miramos si el producto ya esta dentro
  const cart = await getCart(userId);
  const item = cart.products.find((item) => item.product._id.toString() === productId);

  // 3. Cantidad que tendria el carrito despues de añadir
  let newQuantity = quantity;
  if (item) {
    newQuantity = item.quantity + quantity;
  }

  // 4. Comprobamos el stock. Si no hay bastantes unidades → error 400 NO_STOCK
  if (newQuantity > product.stock) {
    let message = "Nomes queden " + product.stock + " unitats de " + product.name + " i en vols " + newQuantity;
    if (product.stock === 0) {
      message = product.name + " esta esgotat";
    }
    const error = new Error(message);
    error.status = 400;
    error.code = "NO_STOCK";
    throw error;
  }

  // 5. Hay stock: si ya estaba le cambiamos la cantidad, si no lo añadimos al final
  if (item) {
    item.quantity = newQuantity;
  } else {
    cart.products.push({ product: product, quantity: newQuantity });
  }

  // 6. Recalculamos el total, ponemos la fecha de ahora y guardamos
  calculateTotal(cart);
  cart.updatedAt = Date.now();
  return await cart.save();
};

// Quitar un producto del carrito (nos quedamos con todos menos ese)
const removeFromCart = async (userId, productId) => {
  const cart = await getCart(userId);
  cart.products = cart.products.filter((item) => item.product._id.toString() !== productId);
  calculateTotal(cart);
  cart.updatedAt = Date.now();
  return await cart.save();
};

// Vaciar el carrito: lista vacia y total 0
const clearCart = async (userId) => {
  const cart = await getCart(userId);
  cart.products = [];
  cart.total = 0;
  cart.updatedAt = Date.now();
  return await cart.save();
};

// Exportamos las funciones para usarlas en el controlador
module.exports = {
  getCart,
  addToCart,
  removeFromCart,
  clearCart,
};
