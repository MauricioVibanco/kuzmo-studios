const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');

require('dotenv').config();

// Importar rutas
const rutasProductos = require('./routes/productos');
const rutasOrdenes = require('./routes/ordenes');

const app = express();

// Middlewares
app.use(cors()); // Permite que tu frontend se comunique con el backend
app.use(express.json()); // Permite recibir datos en formato JSON

// Archivos estáticos (para ver las fotos subidas desde la PC)
app.use('/uploads', express.static('uploads'));

// Rutas de la API
app.use('/api/productos', rutasProductos);
app.use('/api/ordenes', rutasOrdenes);

// Conexión a la Base de Datos (MongoDB)
const MONGO_URI = process.env.MONGO_URI || 'mongodb://localhost:27017/farwell_clone';
mongoose.connect(MONGO_URI)
    .then(() => console.log('🔥 Conectado exitosamente a MongoDB'))
    .catch(err => console.error('Error al conectar a MongoDB:', err));

// Ruta de prueba
app.get('/', (req, res) => {
    res.send('El servidor de la tienda está corriendo...');
});

// Levantar Servidor
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
    console.log(`🚀 Servidor listo en http://localhost:${PORT}`);
});