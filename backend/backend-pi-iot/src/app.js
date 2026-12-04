const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const env = require('./config/env');
const rotas = require('./routes');
const { naoEncontrado, tratarErros } = require('./middlewares/erro');

// Cria o app Express. Fica separado do server.js para os testes importarem sem abrir porta.
const app = express();

// Atras de proxy (Render, Railway...) o IP real vem no header; precisamos disso para o rate limit
if (env.trustProxy) app.set('trust proxy', env.trustProxy);

app.use(helmet()); // headers de seguranca
app.use(cors({
  origin(origin, callback) {
    // Next/BFF usa chamadas servidor-servidor sem Origin; browsers exigem origem exata.
    callback(null, !origin || env.frontUrls.includes(origin));
  },
  credentials: false, // O cookie pertence ao Next, nunca ao dominio do Render.
  methods: ['GET', 'POST', 'PATCH', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
}));
app.use(express.json({ limit: '100kb' }));
if (!env.teste) app.use(morgan(env.producao ? ':method :url :status :response-time ms' : 'dev'));

app.use('/api', rotas);
app.use(naoEncontrado);
app.use(tratarErros);

module.exports = app;
