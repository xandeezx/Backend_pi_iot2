const router = require('express').Router();
const { autenticar } = require('../middlewares/auth');
const { criarClimapi } = require('../services/climapi');
const { ErroApp } = require('../utils');
const climapi = criarClimapi();
router.use(autenticar);
router.get('/previsao', async (req, res) => {
  const { local, variavel, data } = req.query;
  let resultado;
  try { resultado = await climapi.consultar({ local, variavel, data }); }
  catch (e) { if (e.status === 400) throw new ErroApp(400, 'Local, variavel ou data invalidos'); throw e; }
  res.set('Cache-Control', 'private, no-store').status(resultado.status === 'indisponivel' ? 503 : 200).json(resultado);
});
module.exports = router;
