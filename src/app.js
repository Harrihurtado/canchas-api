const express = require('express');
const helmet = require('helmet');
const cors = require('cors');
const morgan = require('morgan');
const config = require('./config/env');
const routes = require('./routes');
const notFound = require('./middlewares/notFound');
const errorHandler = require('./middlewares/errorHandler');

const app = express();

app.use(helmet());
// En producción solo se aceptan peticiones del frontend desplegado (CORS_ORIGIN). Sin la variable, se acepta cualquiera.
const origenes = process.env.CORS_ORIGIN ? process.env.CORS_ORIGIN.split(',').map((o) => o.trim()) : undefined;
app.use(cors(origenes ? { origin: origenes } : undefined));
app.use(express.json());
if (config.nodeEnv === 'development') app.use(morgan('dev'));

app.use('/api', routes);

app.use(notFound);
app.use(errorHandler);

module.exports = app;
