const mongoose = require('mongoose');

const productoSchema = new mongoose.Schema({
    nombre: { type: String, required: true },
    precio: { type: Number, required: true },
    categoria: { type: String, required: true },
    descripcion: { type: String },
    esDestacado: { type: Boolean, default: false },
    colores: { type: Array, default: [] },
    talles: { type: Array, default: [] },
    // Cambiamos de String único a un array de Strings
    imagenes: { type: [String], default: [] }, 
    imagen: { type: String } // Opcional: puedes mantenerlo temporalmente por compatibilidad si ya tienes productos cargados
}, { timestamps: true });

module.exports = mongoose.model('Producto', productoSchema);