// Script per provar els models. S'executa des de la carpeta api amb:
// node src/scripts/provaModels.js
// (No forma parte de la API: solo sirve para comprobar que los modelos validan bien)
// OJO: al empezar borra TODOS los datos de la base de datos (categorias,
// productos, usuarios...). Ejecutalo solo si no te importa perderlos

// Cargamos el .env, Mongoose, la función de conexión y los 5 modelos
require("dotenv").config();
const mongoose = require("mongoose");
const connectDB = require("../config/db");
const Category = require("../models/Category");
const Product = require("../models/Product");
const User = require("../models/User");
const Cart = require("../models/Cart");
const Order = require("../models/Order");

// Función con todas las pruebas, en orden
async function provar() {
  // Nos conectamos a MongoDB
  await connectDB();

  // Borramos los datos de la prueba anterior
  await Category.deleteMany({});
  await Product.deleteMany({});
  await User.deleteMany({});
  await Cart.deleteMany({});
  await Order.deleteMany({});

  // Esperamos a que MongoDB cree los índices
  // (si no, el unique del email todavía podría no funcionar)
  await User.init();
  await Product.init();

  // 1. Datos correctos: se tienen que guardar
  // Creamos una categoría (el slug es obligatorio)
  const roba = await Category.create({ name: "Roba", slug: "roba" });
  // Creamos un producto de esa categoría (usamos el _id de la categoría)
  const samarreta = await Product.create({
    name: "Samarreta",
    price: 19.99,
    stock: 10,
    category: roba._id,
  });
  // Creamos un usuario. El modelo guarda el hash, no la contrasena:
  // aqui ponemos un texto cualquiera porque solo probamos el modelo
  // (el hash de verdad lo hace bcrypt en userService)
  const anna = await User.create({
    name: "Anna",
    email: "anna@prova.com",
    passwordHash: "hash-de-prova",
  });
  // Creamos el carrito de ese usuario con 2 camisetas
  const carret = await Cart.create({
    user: anna._id,
    products: [{ product: samarreta._id, quantity: 2 }],
  });
  // Creamos un pedido que sale de ese carrito
  await Order.create({
    cart: carret._id,
    products: [{ product: samarreta._id, quantity: 2, price: 19.99 }],
    total: 39.98,
    shippingAddress: "C/ Major 1",
  });
  // Si llegamos aquí, todo se ha guardado bien
  console.log(
    "OK: s'han guardat la categoria, el producte, l'usuari, el carret i la comanda",
  );

  // 2. Producto con datos incorrectos: tiene que dar error
  // Falla por: falta la categoría (required), precio negativo (min)
  // y stock con decimales (validación custom)
  // try: intentamos guardarlo / catch: si da error, lo escribimos y seguimos
  try {
    await Product.create({ name: "Gorra", price: -5, stock: 2.5 });
  } catch (error) {
    console.log("ERROR esperat (producte):", error.message);
  }

  // 3. Usuario con datos incorrectos: tiene que dar error
  // Falla por: email sin @ (match), falta el passwordHash (required)
  // y un rol que no existe (enum)
  try {
    await User.create({
      name: "Pep",
      email: "aixo-no-es-un-email",
      role: "jefe",
    });
  } catch (error) {
    console.log("ERROR esperat (usuari):", error.message);
  }

  // 4. Email repetido: tiene que dar error por el unique
  // (este error, E11000, lo da MongoDB y no Mongoose)
  try {
    await User.create({
      name: "Anna 2",
      email: "anna@prova.com",
      passwordHash: "hash-de-prova",
    });
  } catch (error) {
    console.log("ERROR esperat (email repetit):", error.message);
  }

  // 5. Carrito con 150 unidades (el máximo es 99): tiene que dar error (max)
  try {
    await Cart.create({
      user: anna._id,
      products: [{ product: samarreta._id, quantity: 150 }],
    });
  } catch (error) {
    console.log("ERROR esperat (carret):", error.message);
  }

  // 6. Miramos los índices de Product (tienen que salir _id_ y category_1)
  // listIndexes() pide la lista a MongoDB y el for los escribe uno a uno
  const indexs = await Product.listIndexes();
  for (const index of indexs) {
    console.log("Índex de Product:", index.name);
  }

  // 7. Comprobamos que buscar por categoría usa el índice (IXSCAN)
  // explain() no devuelve los productos, sino CÓMO ha hecho MongoDB la búsqueda.
  // Si en esa explicación aparece "IXSCAN", es que ha usado el índice
  const pla = await Product.find({ category: roba._id }).explain();
  if (JSON.stringify(pla).includes("IXSCAN")) {
    console.log("La cerca per categoria fa servir l'índex (IXSCAN)");
  } else {
    console.log("La cerca per categoria NO fa servir l'índex");
  }

  // Nos desconectamos de MongoDB para que el script termine
  await mongoose.disconnect();
}

// Ejecutamos las pruebas
provar();
