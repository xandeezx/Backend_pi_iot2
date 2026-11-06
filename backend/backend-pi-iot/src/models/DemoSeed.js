const mongoose = require('mongoose');
// Ancora unica: repetir a carga nao cria outra janela de historico.
module.exports = mongoose.model('DemoSeed', new mongoose.Schema({ _id: String, ancora: { type: Date, required: true } }));
