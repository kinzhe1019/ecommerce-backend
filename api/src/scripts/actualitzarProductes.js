// Script para preparar los productos para la sesion 12 (carret).
// S'executa des de la carpeta api amb:
// node src/scripts/actualitzarProductes.js
// No crea ni borra nada: busca por nombre los 6 productos que ya tenemos
// y les pone descripcion, imagen y el stock para probar el carret.
// Se puede ejecutar las veces que haga falta (por ejemplo para volver a poner el stock)

// Cargamos el .env, Mongoose, la funcion de conexion y el modelo Product
require("dotenv").config();
const mongoose = require("mongoose");
const connectDB = require("../config/db");
const Product = require("../models/Product");

// Los 6 productos. El precio y la categoria no se tocan.
// El stock esta pensado para probar: Phoenix 2 (quedan pocos) y Omen 0 (esgotat)
const products = [
  {
    name: "Dessuadora Jett",
    description: "Dessuadora negra amb el logo de la Jett.",
    stock: 20,
    image: "https://placehold.co/400x300/0f1923/ff4655?text=Dessuadora+Jett&font=oswald",
  },
  {
    name: "Samarreta Phoenix",
    description: "Samarreta de coto amb el Phoenix.",
    stock: 2,
    image: "https://placehold.co/400x300/0f1923/ff4655?text=Samarreta+Phoenix&font=oswald",
  },
  {
    name: "Mousepad Reyna XL",
    description: "Alfombreta de ratoli XL amb la Reyna.",
    stock: 15,
    image: "https://placehold.co/400x300/0f1923/ff4655?text=Mousepad+Reyna+XL&font=oswald",
  },
  {
    name: "Clauer Spike",
    description: "Clauer de metall amb forma de Spike.",
    stock: 50,
    image: "https://placehold.co/400x300/0f1923/ff4655?text=Clauer+Spike&font=oswald",
  },
  {
    name: "Figura Sage",
    description: "Figura de la Sage de 20 cm.",
    stock: 8,
    image: "https://placehold.co/400x300/0f1923/ff4655?text=Figura+Sage&font=oswald",
  },
  {
    name: "Figura Omen",
    description: "Figura de l'Omen de 20 cm.",
    stock: 0,
    image: "https://placehold.co/400x300/0f1923/ff4655?text=Figura+Omen&font=oswald",
  },
];

async function actualitzar() {
  await connectDB();

  for (const product of products) {
    // Buscamos el producto por nombre y le cambiamos los datos.
    // runValidators: true = tambien mira las validaciones del modelo (stock entero y no negativo)
    const updated = await Product.findOneAndUpdate({ name: product.name }, product, {
      runValidators: true,
    });

    // Si no lo encuentra devuelve null (no lo crea)
    if (updated) {
      console.log("Producte OK:", product.name, "- estoc", product.stock);
    } else {
      console.log("No trobat:", product.name);
    }
  }

  // Cerramos la conexion para que el script acabe
  await mongoose.disconnect();
}

actualitzar();
