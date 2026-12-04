# PI Vale Sensing — roteiro da apresentação acadêmica

Preparação verificada em **05/11/2026**, com Next.js, Express e MongoDB locais. O design, os estilos e os ativos visuais foram preservados. A apresentação usa **dados fictícios persistidos**, claramente identificados como simulação; login, RBAC, gravação e consultas são funcionalidades reais do ambiente local.

## Acesso e contas de teste

Abra **http://127.0.0.1:3000/login**.

- Administrador: use os valores de `ADMIN_EMAIL` e `ADMIN_SENHA` já presentes no arquivo privado `backend/backend-pi-iot/.env`. Essa conta não foi alterada pelo seed.
- Analista e Produtor: consulte localmente `backend/backend-pi-iot/.local/apresentacao/credenciais.env`. Cada conta tem uma senha aleatória; os valores não são publicados neste roteiro nem impressos pelo seed.
- Não projete o arquivo de credenciais, não o inclua em slides e não o compartilhe junto dos relatórios. Ele está dentro de `.local/`, ignorado pelo Git. Os relatórios de verificação contêm somente resultados sanitizados.

O perfil é definido pela conta autenticada, não por escolha livre no navegador. Entre com cada conta em sequência e use **Sair da conta** ao trocar de papel. `/perfil` mostra o papel consultado no servidor. Restaurar a aparência em `/configuracoes` não altera permissões.

## Dados preparados

| Conteúdo | Quantidade | Identificação |
|---|---:|---|
| Propriedades | 4 | Manga e uva em Petrolina/PE e Juazeiro/BA; nomes dizem “demonstrativa” |
| Dispositivos | 6 | IDs `DEMO-*`, 4 de campo e 2 de packing; `fonte:simulado` |
| Leituras históricas | 4.320 | 30 dias, intervalo de uma hora, temperatura e umidade; sem luz/solo inventados |
| Usuários de teste | 2 | Analista e Produtor; credenciais exclusivas do ambiente local |
| Alertas de cenário | 6 | Títulos “Simulado”, com pendente, reconhecido, tratamento e resolvido |
| Eventos acadêmicos | 8 | `simulado:true`, método `SIMULADO`; identificados na lista e separados no relatório de segurança |

Há cenários de temperatura elevada, umidade baixa, sensor sem comunicação e ocorrência resolvida. O equipamento `DEMO-JUA-MANGA-01` está configurado para simular ausência de comunicação. Os dispositivos de packing têm faixas térmicas próprias. O simulador pode acrescentar leituras e novos alertas ao longo da sessão conforme `SIMULAR` no `.env`; esses registros também são simulados, por isso os totais gerais do banco podem superar os totais fixos do seed.

As propriedades existem na coleção `Propriedade`; os dispositivos persistem os identificadores e rótulos usados nas agregações dos painéis. Não foi implementado isolamento de contas por propriedade. O Produtor de teste consulta o conjunto autorizado pelo papel, não uma propriedade privada individual.

## Sequência sugerida

1. **Explique o fluxo:** ESP32 → ThingSpeak → Express → MongoDB → Next.js. Nesta apresentação, o simulador ocupa o lugar das observações físicas; não há comprovação de hardware real.
2. **Entre como Produtor:** mostre o resumo, alterne manga/uva e abra **Clima**. Explique que os números são fictícios, mas vieram de consultas reais ao banco. Compare os períodos de 7 e 30 dias e a tabela recente. Abra os avisos para mostrar os estados persistidos. Se executar uma ação autorizada manualmente, ela fica salva; repetir o seed não desfaz a ação.
3. **Entre como Analista:** mostre as quatro propriedades, as médias por cultura, **Histórico** e **Manga × Uva**. As séries são médias diárias do histórico persistido. Lacunas não são preenchidas com medições inventadas. **Qualidade dos dados** mostra fontes simuladas e seus estados; completude estatística não calculada permanece sem valor.
4. **Mostre os limites de acesso:** com a conta Analista ou Produtor, tente abrir `/admin`. O servidor impede o acesso ao painel administrativo. O Analista não pode executar ações sobre alertas; o Produtor não acessa o painel analítico. Os bloqueios também são aplicados pela API, não apenas pelo menu.
5. **Entre como Administrador:** mostre os seis dispositivos, seus estados e os eventos recentes de um equipamento. Em **Usuários**, apresente as contas de teste persistidas. Não é necessário criar/desativar contas existentes para demonstrar persistência: os dados permanecem após recarregar e após nova conexão ao MongoDB.
6. **Abra Relatórios:** Operação apresenta contagens do banco; Eventos identifica os registros acadêmicos; Segurança separa acessos reais dos cenários fictícios. Qualidade mostra o resultado real do Jest, gerado por `npm run test:report`.
7. **Mostre as integrações reais e seus limites:** a previsão ClimAPI foi validada com OAuth2 e aparece em oito gráficos, quatro variáveis por município, no Produtor/Clima e no Analista. São previsões GFS reais, separadas dos sensores simulados. O eixo usa horizontes relativos de +6 a +240 horas; o horário exato da execução não é fornecido. O assistente Gemini usa `gemini-3.6-flash`, validado nos três perfis, sem receber telemetria privada. ThingSpeak ainda não tem canal real configurado. Mercado/logística e janela de colheita permanecem indisponíveis; a colheita depende de Data Science.

Não use as telas da seção **Protótipo demonstrativo** como evidência de integração: `/`, `/monitoramento`, `/dispositivos`, `/historico` e `/alertas` originais ainda usam fixtures do protótipo. Use `/produtor`, `/analista` e `/admin` para o fluxo integrado.

## Repetir o seed sem apagar dados

Na pasta `backend/backend-pi-iot`:

```powershell
npm run seed:apresentacao
```

O comando funciona somente com URI MongoDB de loopback e fora de produção. Usa uma âncora fixa da primeira execução, identificadores reservados e `$setOnInsert`. Não executa `dropDatabase`, `deleteMany`, exclusão de arquivos, conversão de dispositivos reais, atualização de senhas ou redefinição de alertas existentes. Detecta colisões com registros não pertencentes ao seed e interrompe sem assumir esses registros.

Na primeira execução desta preparação, os **7 documentos preexistentes foram preservados sem alteração**. Na segunda, **nenhum registro foi inserido** e os **4.354 documentos comparados permaneceram iguais**. As comparações usaram hashes em memória, sem imprimir conteúdos ou senhas. O resultado mais recente está em `.local/apresentacao/resultado-seed.json`.

Preserve o arquivo de credenciais. Se ele estiver ausente para uma carga já existente, o comando não recria senhas. Alterações posteriores feitas por administradores ou usuários autorizados são preservadas, inclusive mudanças de nome, situação e estado de alertas. O seed não restaura essas alterações para um estado inicial. O histórico permanece ancorado na primeira carga; repetir o comando não avança artificialmente a janela temporal.

## Verificações realizadas

| Verificação | Resultado |
|---|---|
| Backend | **67 testes aprovados**, 4 suítes; inclui idempotência, preservação, conflitos, RBAC e separação de eventos simulados |
| Frontend | **18 testes Node + 433 testes Vitest aprovados**, 38 arquivos Vitest |
| TypeScript e build Next.js | Aprovados |
| ESLint | Sem erros; 1 aviso existente sobre fonte no layout |
| Ambiente de apresentação | **88 verificações HTTP/DOM aprovadas**, 22 visitas a páginas com os três perfis |
| Gráficos | SVGs preenchidos, com ao menos duas séries nas telas verificadas e sem NaN/Infinity nos caminhos |
| Indicadores | Valores finitos, propriedades/culturas presentes e proveniência de simulação conferida |
| Persistência | Confirmada após o seed, nova conexão ao banco e consultas dos três perfis; sem limpeza do banco local |
| Integrações externas | ClimAPI OAuth2 e oito séries reais confirmadas; Gemini real nos três perfis. ThingSpeak sem canal real. Evidências atuais em FINALIZACAO_INTEGRACOES.md |

O máximo observado nas visitas locais HTTP/DOM foi **1.153 ms**, incluindo compilação do modo de desenvolvimento e parsing do documento. Esse número não mede renderização visual no navegador, rede externa, disponibilidade ou desempenho sob carga. Não foi feita inspeção visual de viewports, teste manual de tooltip no navegador nem pesquisa com usuários; são verificações manuais recomendadas antes da apresentação.

Para repetir a verificação aditiva, com API e Next.js iniciados:

```powershell
# backend/backend-pi-iot
npm run verify:apresentacao
```

Esse comando consulta o banco e os painéis, autentica as três contas e testa acessos negados. Não altera contas, dispositivos, leituras ou alertas e não limpa nenhuma coleção. Acrescenta apenas os logs normais de autenticação/acesso negado. Seu relatório sanitizado fica em `.local/apresentacao/verificacao.json`. Não usa o antigo smoke que limpa um banco de teste local.

Para os testes automatizados, mantenha a execução fora de produção e force um MongoDB efêmero novo:

```powershell
# backend/backend-pi-iot — não apontar para banco existente
$env:MONGO_URI_TESTE=''
npm run test:report
```

O runner cria um banco de teste novo e descarta somente seus próprios dados efêmeros. Nenhum banco local existente foi usado ou limpo pelos testes desta preparação.

## Pendências que devem ser informadas

- Sem hardware/canal ThingSpeak real, não afirmar RF01/RF02 validados em campo.
- ClimAPI: unidade e JSON validados; horário exato da execução e período de acumulação da precipitação não são fornecidos. Não apresentar horários locais ou totais diários inferidos. Renovação OAuth foi testada de forma controlada; a expiração natural do token real não foi aguardada.
- Gemini funciona com `gemini-3.6-flash`, sujeito à disponibilidade/quota do provedor; não recebe telemetria privada nem funciona como modelo agronômico.
- Mercado/logística reais e modelo validado de janela de colheita continuam dependentes de outras frentes.
- Isolamento por propriedade, recuperação de senha, push/e-mail, PDF/CSV, nuvem, backup, SLA, escala e LGPD completa não estão homologados.
- O desenho existente foi preservado; a inspeção visual no navegador permanece uma etapa manual.

Nenhum dado existente foi apagado ou limpo e nenhum deploy foi realizado. A matriz completa RF/RNF e a arquitetura permanecem em [VALIDACAO_E_INTEGRACOES.md](VALIDACAO_E_INTEGRACOES.md).
