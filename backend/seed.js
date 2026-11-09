// backend/seed.js
const mongoose = require('mongoose');
const Producto = require('./models/Producto');
require('dotenv').config();

const productosIniciales = [
    {
        nombre: "Remera Heavyweight Black",
        descripcion: "Remera oversize de algodón pesado 24s. Estampa en serigrafía en el pecho.",
        precio: 32000,
        imagen: "https://images.unsplash.com/photo-1521572267360-ee0c2909d518?q=80&w=1000",
        categoria: "remeras",
        talles: ["S", "M", "L", "XL"],
        stock: 50,
        esDestacado: true
    },
    {
        nombre: "Hoodie Cyberpunk Grey",
        descripcion: "Buzo frisado premium con capucha doble y moldería boxy fit.",
        precio: 58000,
        imagen: "https://images.unsplash.com/photo-1556821840-3a63f95609a7?q=80&w=1000",
        categoria: "hoodies",
        talles: ["M", "L", "XL"],
        stock: 35,
        esDestacado: true
    },
    {
        nombre: "Pantalón Cargo Acid",
        descripcion: "Pantalón cargo de gabardina con proceso de lavado ácido y 6 bolsillos.",
        precio: 64000,
        imagen: "https://images.unsplash.com/photo-1517423568366-8b83523034fd?q=80&w=1000",
        categoria: "pantalones",
        talles: ["38", "40", "42", "44"],
        stock: 20,
        esDestacado: true
    }
];

mongoose.connect(process.env.MONGO_URI)
    .then(async () => {
        console.log("⏳ Conectado a la base de datos... Limpiando datos viejos...");
        await Producto.deleteMany({}); // Borra para no duplicar si lo corres dos veces
        
        console.log("📦 Insertando los productos del Drop...");
        await Producto.insertMany(productosIniciales);
        
        console.log("✅ ¡Productos cargados con éxito en MongoDB Atlas!");
        process.exit(); // Cierra el script
    })
    .catch(err => {
        console.error("❌ Error al cargar productos:", err);
        process.exit(1);
    });