const mongoose = require('mongoose');

const OrdenSchema = new mongoose.Schema({
    cliente: {
        nombre: { type: String, required: true },
        email: { type: String, required: true },
        telefono: { type: String, required: true },
       // direccion: { type: String, required: true }
    },
    productos: [
        {
            productoId: { type: mongoose.Schema.Types.ObjectId, ref: 'Producto', required: true },
            nombre: { type: String, required: true },
            cantidad: { type: Number, required: true },
            precio: { type: Number, required: true }
        }
    ],
    total: { type: Number, required: true },
    estado: { type: String, default: 'Pendiente', enum: ['Pendiente', 'Preparando', 'Enviado', 'Entregado'] },
    fecha: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Orden', OrdenSchema);