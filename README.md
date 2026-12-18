# Calculadora CBS/IBS — cliente da API piloto da Receita

Interface web para o endpoint `POST /calculadora/regime-geral` da Calculadora de Consumo
(piloto CBS/IBS, `piloto-cbs.tributos.gov.br`). Cliente **não oficial**; o resultado é simulação.

- API pública, sem autenticação. Contrato (OpenAPI): `…/servico/calculadora-consumo/api/api-docs`
- A API **não envia CORS**, por isso o app usa o proxy `/rfb-api/*` (Vite em dev; `server.mjs` em produção).

## Uso

```bash
npm install
npm run dev            # desenvolvimento, http://localhost:5173
npm run build && npm start   # produção, http://localhost:8080 (PORT para mudar)
```

## Funcionalidades
UF/município (IBGE), data do fato gerador, múltiplos itens (NCM ou NBS), CST/cClassTrib
carregados da API para a data informada, Imposto Seletivo opcional, totais, memória de cálculo,
JSON bruto, CSV e aviso quando a API sinaliza dados simulados (`x-warning-dados-simulados`).

## Pontos de atenção
- Fato gerador a partir de 01/01/2027: a API exige alíquotas nominais informadas pelo usuário (o app não preenche valores).
- NCM/NBS sujeitos ao Imposto Seletivo exigem o grupo do IS (a API retorna 422 se faltar).
- As alíquotas retornadas variam por data e são dados do piloto; confira na LC 214/2025 e atos oficiais antes de qualquer uso fiscal.
- Se o servidor ficar atrás de proxy de saída, use `NODE_USE_ENV_PROXY=1` com `npm start`.
