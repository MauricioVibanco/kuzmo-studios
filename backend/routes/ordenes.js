const express = require('express');
const router = express.Router();
const Orden = require('../models/Orden');

// 1. OBTENER TODAS LAS ÓRDENES (Para tu panel de admin)
router.get('/', async (req, res) => {
    try {
        const ordenes = await Orden.find().sort({ fecha: -1 }); // Trae las más recientes primero
        res.json(ordenes);
    } catch (err) {
        res.status(500).json({ message: 'Error al obtener las órdenes', error: err.message });
    }
});

// 2. CREAR UNA NUEVA ÓRDEN (Para cuando un cliente compra en la tienda)
router.post('/', async (req, res) => {
    try {
        const nuevaOrden = new Orden(req.body);
        await nuevaOrden.save();
        res.status(201).json({ message: '¡Orden registrada con éxito!', orden: nuevaOrden });
    } catch (err) {
        res.status(400).json({ message: 'Error al procesar la compra', error: err.message });
    }
});

// 3. CAMBIAR EL ESTADO DE UN PEDIDO (Ej. de Pendiente a Enviado)
router.put('/:id', async (req, res) => {
    try {
        const { estado } = req.body;
        const ordenActualizada = await Orden.findByIdAndUpdate(
            req.params.id,
            { estado },
            { new: true }
        );
        if (!ordenActualizada) return res.status(404).json({ message: 'Orden no encontrada' });
        res.json({ message: 'Estado del pedido actualizado', orden: ordenActualizada });
    } catch (err) {
        res.status(400).json({ message: 'Error al actualizar estado', error: err.message });
    }
});

// 4. ELIMINAR UNA ORDEN POR SU ID (Para limpiar pedidos del panel)
router.delete('/:id', async (req, res) => {
    try {
        const ordenEliminada = await Orden.findByIdAndDelete(req.params.id);
        if (!ordenEliminada) {
            return res.status(404).json({ message: 'Orden no encontrada' });
        }
        res.json({ message: 'Orden eliminada correctamente' });
    } catch (err) {
        res.status(500).json({ message: 'Error al eliminar la orden', error: err.message });
    }
});

module.exports = router;