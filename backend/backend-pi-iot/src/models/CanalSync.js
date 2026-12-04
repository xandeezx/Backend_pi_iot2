const mongoose = require('mongoose');
// Reserva atomica por canal: consultas concorrentes/instancias compartilham o mesmo intervalo.
const schema = new mongoose.Schema({ _id: String, em: { type: Date, required: true } });
module.exports = mongoose.model('CanalSync', schema);
