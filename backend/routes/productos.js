const express = require('express');
const router = express.Router();
const multer = require('multer');
const ImageKit = require('@imagekit/nodejs');
const { toFile } = ImageKit;
const Producto = require('../models/Producto');

// Inicializa el cliente con tu Private Key (y opcionalmente URL endpoint)
const imagekit = new ImageKit({
    privateKey: process.env.IMAGEKIT_PRIVATE_KEY,
    // Si querés generar URLs luego podés usar imagekit.helper.buildSrc({ urlEndpoint: process.env.IMAGEKIT_URL_ENDPOINT, ... })
});

// Guardar archivos en memoria (evita el sistema de archivos efímero de Render)
const upload = multer({
    storage: multer.memoryStorage(),
    limits: { fileSize: 5 * 1024 * 1024 } // Máx. 5 MB por archivo
});

async function subirImagenAImageKit(file, folder = '/kuzmo-studios/productos') {
    const archivoConvertido = await toFile(file.buffer, file.originalname);
    const respuesta = await imagekit.files.upload({
        file: archivoConvertido,
        fileName: file.originalname,
        folder
    });
    return respuesta.url;
}

async function subirMultiplesImagenes(files = []) {
    if (!files || files.length === 0) return [];
    return Promise.all(files.map(file => subirImagenAImageKit(file)));
}

// Helper para procesar arrays de colores/talles recibidos de FormData
function procesarCampoArray(valor) {
    if (!valor) return [];
    if (Array.isArray(valor)) return valor;
    if (typeof valor === 'string') {
        try {
            const parseado = JSON.parse(valor);
            return Array.isArray(parseado) ? parseado : [parseado];
        } catch (e) {
            return valor.split(',').map(s => s.trim()).filter(Boolean);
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

        const listaColores = procesarCampoArray(colores);
        const listaTalles = procesarCampoArray(talles);

        if (listaColores.length === 0) {
            return res.status(400).json({ message: 'Debes ingresar al menos un color para el producto.' });
        }
        if (listaTalles.length === 0) {
            return res.status(400).json({ message: 'Debes seleccionar al menos un talle para el producto.' });
        }

        const urlsImagenes = await subirMultiplesImagenes(req.files);

        const nuevoProducto = new Producto({
            nombre,
            descripcion,
            precio: Number(precio),
            imagenes: urlsImagenes,
            imagen: urlsImagenes[0] || '',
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

        let imagenesConservadas = [];
        if (req.body.imagenesExistentes) {
            try {
                const parseadas = JSON.parse(req.body.imagenesExistentes);
                if (Array.isArray(parseadas)) {
                    imagenesConservadas = parseadas.filter(url =>
                        productoAnterior.imagenes.includes(url) || url === productoAnterior.imagen
                    );
                }
            } catch (e) {
                imagenesConservadas = [];
            }
        }

        const nuevasImgsUrls = await subirMultiplesImagenes(req.files);
        const totalImagenes = [...imagenesConservadas, ...nuevasImgsUrls];

        datosActualizados.imagenes = totalImagenes;
        datosActualizados.imagen = totalImagenes[0] || '';

        if (datosActualizados.colores) {
            datosActualizados.colores = procesarCampoArray(datosActualizados.colores);
        }
        if (datosActualizados.talles) {
            datosActualizados.talles = procesarCampoArray(datosActualizados.talles);
        }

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
