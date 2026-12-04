const mongoose = require('mongoose');
const schema = new mongoose.Schema({
  _id: String,
  nome: { type: String, required: true },
  cultura: { type: String, enum: ['manga', 'uva'], required: true },
  municipio: { type: String, enum: ['Petrolina', 'Juazeiro'], required: true },
  uf: { type: String, enum: ['PE', 'BA'], required: true },
  demonstrativa: { type: Boolean, default: false },
  demoSeed: { type: String, default: '' },
}, { timestamps: true });
module.exports = mongoose.model('Propriedade', schema);
