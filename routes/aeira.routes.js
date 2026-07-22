const express = require('express');
const router = express.Router();
const AirData = require('../models/AeiraData.model');
const AirControl = require('../models/AeiraControl.model');

// 1. GET /api/v1/aeira/gas/status
// Debe retornar { ppm: number, status: "SAFE" | "WARNING" | "CRITICAL" }
router.get('/gas/status', async (req, res) => {
  try {
    const latest = await AirData.findOne().sort({ fecha_hora: -1 });
    if (!latest) {
      return res.json({ ppm: 0, status: 'SAFE' });
    }
    const ppm = latest.sensores.nivel_gas;
    let status = 'SAFE';
    if (ppm >= 300) {
      status = 'CRITICAL';
    } else if (ppm >= 120) {
      status = 'WARNING';
    }
    res.json({ ppm, status });
  } catch (error) {
    res.status(500).json({ message: 'Error retrieving gas status', error: error.message });
  }
});

// 2. GET /api/v1/aeira/valve/status
// Retorna "OPEN" o "CLOSED"
router.get('/valve/status', async (req, res) => {
  try {
    let control = await AirControl.findOne();
    if (!control) {
      control = await AirControl.create({});
    }
    const status = control.valvula || (control.ventana === 'CERRADA' ? 'CLOSED' : 'OPEN');
    res.send(status);
  } catch (error) {
    res.status(500).send('OPEN');
  }
});

// 3. POST /api/v1/aeira/valve/trigger-close
// Simula el cierre del servomotor 3D
router.post('/valve/trigger-close', async (req, res) => {
  try {
    const updated = await AirControl.findOneAndUpdate(
      {},
      { 
        $set: { 
          valvula: 'CLOSED', 
          modo_manual: true, 
          ventana: 'CERRADA',
          ventilador: 'OFF',
          alarma: 'ON',
          updated_at: new Date() 
        } 
      },
      { new: true, upsert: true, runValidators: true, setDefaultsOnInsert: true }
    );
    res.json({ status: 'CLOSED', message: 'Cierre de emergencia activado', control: updated });
  } catch (error) {
    res.status(500).json({ message: 'Error triggering valve close', error: error.message });
  }
});

// 4. POST /api/v1/aeira/valve/reset
// Restablece la válvula a OPEN
router.post('/valve/reset', async (req, res) => {
  try {
    const updated = await AirControl.findOneAndUpdate(
      {},
      { 
        $set: { 
          valvula: 'OPEN', 
          modo_manual: false, 
          ventana: 'ABIERTA',
          ventilador: 'ON',
          alarma: 'OFF',
          updated_at: new Date() 
        } 
      },
      { new: true, upsert: true, runValidators: true, setDefaultsOnInsert: true }
    );
    res.json({ status: 'OPEN', message: 'Válvula restablecida', control: updated });
  } catch (error) {
    res.status(500).json({ message: 'Error resetting valve', error: error.message });
  }
});

// 5. GET /api/v1/aeira/alerts/logs
// Retorna la lista / histórico de registros
router.get('/alerts/logs', async (req, res) => {
  try {
    const readings = await AirData.find().sort({ fecha_hora: -1 });
    res.json(readings);
  } catch (error) {
    res.status(500).json({ message: 'Failed to fetch alert logs', error: error.message });
  }
});

// 6. POST /api/v1/aeira/alerts/logs
// Para permitir la ingesta de datos en este nuevo path
router.post('/alerts/logs', async (req, res) => {
  try {
    const payload = { ...req.body };
    if (Object.prototype.hasOwnProperty.call(payload, 'fecha_hora')) {
      const parsed = new Date(payload.fecha_hora);
      if (Number.isNaN(parsed.getTime())) {
        delete payload.fecha_hora;
      } else {
        payload.fecha_hora = parsed;
      }
    }
    const reading = await AirData.create(payload);
    res.status(201).json(reading);
  } catch (error) {
    res.status(400).json({ message: 'Invalid air data payload', error: error.message });
  }
});

module.exports = router;
