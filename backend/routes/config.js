// backend/routes/config.js
//const express = require('express');
//const router = express.Router();
//const Config = require('../models/Config');

// GET: Obtener la configuración actual del Home
//router.get('/', async (req, res) => {
  //  try {
   //     let config = await Config.findOne();
   //     if (!config) {
     //       config = await Config.create({});
    //    }
        res.json(config);
  //  } catch (error) {
        res.status(500).json({ error: 'Error al obtener la configuración' });
 //   }
//});

// PUT: Actualizar la configuración desde el panel Admin
//router.put('/', async (req, res) => {
  //  try {
   //     const { bannerImagen, contadorActivo, fechaContador, tituloContador } = req.body;
        
   //     let config = await Config.findOne();
   //     if (!config) {
      //      config = new Config();
    //    }

     //   config.bannerImagen = bannerImagen || '';
     //   config.contadorActivo = Boolean(contadorActivo);
     //   config.fechaContador = fechaContador || '';
     //   config.tituloContador = tituloContador || 'PRÓXIMO DROP EN:';

     //   await config.save();
     //   res.json({ ok: true, mensaje: 'Configuración actualizada con éxito', config });
  //  } catch (error) {
        res.status(500).json({ error: 'Error al actualizar la configuración' });
  //  }
//});

//module.exports = router;