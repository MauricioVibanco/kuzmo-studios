const express = require('express');
const router = express.Router();
const multer = require('multer');
const path = require('path');
const Producto = require('../models/Producto');

// Configuración de almacenamiento de Multer
const storage = multer.diskStorage({
    destination: function (req, file, cb) {
        cb(null, 'uploads/'); // Carpeta donde se guardan los archivos
    },

    filename: function (req, file, cb) {
        // Le da un nombre único usando la fecha actual para evitar que se pisen fotos con el mismo nombre
        cb(null, Date.now() + path.extname(file.originalname)); 
    }
});

const upload = multer({ storage: storage });

// Helper para procesar arrays de colores/talles recibidos de FormData
function procesarCampoArray(valor) {
    if (!valor) return [];
    if (Array.isArray(valor)) return valor;
    if (typeof valor === 'string') {
        try {
            const parseado = JSON.parse(valor);
            return Array.isArray(parseado) ? parseado : [parseado];
        } catch (e) {
            return valor.split(',').map(s => s.trim());
        }
    }
    return [];
}

// ==========================================
// 1. OBTENER TODOS LOS PRODUCTOS
// ==========================================
router.get('/', async (req, res) => {
    try {
        const productos = await Producto.find();
        res.json(productos);
    } catch (err) {
        res.status(500).json({ message: 'Error al obtener productos' });
    }
});

// ==========================================
// 2. OBTENER UN SOLO PRODUCTO POR ID
// ==========================================
router.get('/:id', async (req, res) => {
    try {
        const producto = await Producto.findById(req.params.id);
        if (!producto) return res.status(404).json({ mensaje: 'Producto no encontrado' });
        res.json(producto);
    } catch (error) {
        res.status(500).json({ mensaje: 'Error al obtener el producto' });
    }
});

// ==========================================
// 3. CREAR UN NUEVO PRODUCTO (Múltiples Imágenes)
// ==========================================
router.post('/', upload.array('imagenes', 5), async (req, res) => {
    try {
        const { nombre, descripcion, precio, categoria, esDestacado, colores, talles } = req.body;
        
        // Process arrays for colors and sizes
        const listaColores = procesarCampoArray(colores);
        const listaTalles = procesarCampoArray(talles);

        // VALIDACIÓN: Verificar que se hayan enviado al menos un color y un talle
        if (listaColores.length === 0) {
            return res.status(400).json({ message: 'Debes ingresar al menos un color para el producto.' });
        }
        if (listaTalles.length === 0) {
            return res.status(400).json({ message: 'Debes seleccionar al menos un talle para el producto.' });
        }

        // Si subieron archivos, armamos el arreglo con las URLs públicas
        const urlsImagenes = req.files ? req.files.map(file => `http://localhost:5000/uploads/${file.filename}`) : [];

        const nuevoProducto = new Producto({ 
            nombre, 
            descripcion, 
            precio: Number(precio), 
            imagenes: urlsImagenes,
            imagen: urlsImagenes[0] || '', // Dejamos la primera como principal para compatibilidad
            categoria, 
            colores: listaColores,
            talles: listaTalles,
            esDestacado: esDestacado === 'true' || esDestacado === true
        });

        await nuevoProducto.save();
        res.status(201).json({ message: 'Producto guardado con éxito', producto: nuevoProducto });
    } catch (err) {
        res.status(400).json({ message: 'Error al guardar el producto', error: err.message });
    }
});

// ==========================================
// 4. EDITAR UN PRODUCTO EXISTENTE (Múltiples Imágenes)
// ==========================================
router.put('/:id', upload.array('imagenes', 5), async (req, res) => {
    try {
        const productoAnterior = await Producto.findById(req.params.id);
        if (!productoAnterior) {
            return res.status(404).json({ message: 'Producto no encontrado' });
        }

        const datosActualizados = { ...req.body };
        
        // 1. Obtener las imágenes existentes que el usuario decidió conservar
        let imagenesConservadas = [];
        if (req.body.imagenesExistentes) {
            try {
                imagenesConservadas = JSON.parse(req.body.imagenesExistentes);
            } catch (e) {
                imagenesConservadas = [];
            }
        }

        // 2. Procesar las nuevas imágenes subidas (si las hay)
        const nuevasImgsUrls = req.files ? req.files.map(file => `http://localhost:5000/uploads/${file.filename}`) : [];

        // 3. Combinar las que se quedaron con las nuevas
        const totalImagenes = [...imagenesConservadas, ...nuevasImgsUrls];
        
        datosActualizados.imagenes = totalImagenes;
        datosActualizados.imagen = totalImagenes[0] || ''; // La primera como principal

        // Parsear arreglos de colores y talles
        if (datosActualizados.colores) {
            datosActualizados.colores = procesarCampoArray(datosActualizados.colores);
        }
        if (datosActualizados.talles) {
            datosActualizados.talles = procesarCampoArray(datosActualizados.talles);
        }

        // Convertir el string del checkbox a booleano real
        if (datosActualizados.esDestacado !== undefined) {
            datosActualizados.esDestacado = datosActualizados.esDestacado === 'true' || datosActualizados.esDestacado === true;
        }

        const productoActualizado = await Producto.findByIdAndUpdate(
            req.params.id, 
            datosActualizados, 
            { new: true }
        );

        res.json({ message: '¡Producto actualizado!', producto: productoActualizado });
    } catch (err) {
        res.status(400).json({ message: 'Error al actualizar el producto', error: err.message });
    }
});

// ==========================================
// 5. ELIMINAR UN PRODUCTO
// ==========================================
router.delete('/:id', async (req, res) => {
    try {
        const productoEliminado = await Producto.findByIdAndDelete(req.params.id);
        if (!productoEliminado) {
            return res.status(404).json({ message: 'Producto no encontrado' });
        }
        res.json({ message: 'Producto eliminado correctamente' });
    } catch (err) {
        res.status(500).json({ message: 'Error al eliminar el producto', error: err.message });
    }
});

module.exports = router;