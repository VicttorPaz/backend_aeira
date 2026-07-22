const express = require('express');
const cors = require('cors');
const morgan = require('morgan');

const app = express();

// Configuración
app.set('port', process.env.PORT || 3000);

// Middlewares
app.use(cors());
app.use(morgan('dev'));
app.use(express.json());

// Rutas Nuevas Temática Aeira (con alias retrocompatibles)
const aeiraUserRoutes = require('./routes/aeira-user.routes');
const aeiraDataRoutes = require('./routes/aeira-data.routes');
const aeiraControlRoutes = require('./routes/aeira-control.routes');
const aeiraReportRoutes = require('./routes/aeira-report.routes');
const aeiraRoutes = require('./routes/aeira.routes');

// Endpoints Temática Aeira (Nuevos)
app.use('/api/aeira/users', aeiraUserRoutes);
app.use('/api/aeira/data', aeiraDataRoutes);
app.use('/api/aeira/control', aeiraControlRoutes);
app.use('/api/aeira/reports', aeiraReportRoutes);
app.use('/api/v1/aeira', aeiraRoutes);

// Endpoints Retrocompatibles (para asegurar que clientes previos y ESP32 no se rompan)
app.use('/api/users', aeiraUserRoutes);
app.use('/api/air-data', aeiraDataRoutes);
app.use('/api/air-control', aeiraControlRoutes);
app.use('/api/reports', aeiraReportRoutes);

module.exports = app;
