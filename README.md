# Area3 Bot

Gateway del asistente de [Area3](https://area3.cl): recibe mensajes de WhatsApp (Evolution API), califica el lead y arma una respuesta. El primer slice corre **sin GPU y sin WhatsApp real**: reglas deterministas + Fastify, cubierto por tests.

## Arquitectura

```
WhatsApp → Evolution → POST /webhooks/evolution → qualifyLead() → sendText() → WhatsApp
                                              ↘ GET /leads (memoria del proceso)
```

Más adelante: Ollama (`minicpm-v` / `llama3.2`) y Playwright en el PC local (RTX 3070), unidos al VPS con Tailscale. Eso **no está implementado**.

## Stack actual

- Node 22+, TypeScript ESM, Fastify 5, Vitest
- Auth del webhook: header `x-webhook-secret`
- Intents: `web` | `ecommerce` | `ia` | `ops` | `unknown`
- Conversación en memoria: historial por teléfono, presupuesto CLP, `GET /leads`
- Envío: Evolution si hay `EVOLUTION_API_*`; si no, log en consola

## Setup

```bash
cp .env.example .env
npm install
npm test
npm run typecheck
npm run dev
```

`WEBHOOK_SECRET` es obligatorio para `npm run dev` / `start`.

```bash
curl -s http://127.0.0.1:3000/health
curl -s -X POST http://127.0.0.1:3000/webhooks/evolution \
  -H "content-type: application/json" \
  -H "x-webhook-secret: change-me" \
  -d "{\"event\":\"messages.upsert\",\"data\":{\"key\":{\"remoteJid\":\"56911111111@s.whatsapp.net\",\"fromMe\":false,\"id\":\"1\"},\"pushName\":\"Camila\",\"message\":{\"conversation\":\"Hola, necesito un sitio web corporativo\"}}}"

curl -s http://127.0.0.1:3000/leads
```

## GitHub

- CI: `.github/workflows/ci.yml` (lint de tipos + tests en cada push/PR)
- PRs: `.github/PULL_REQUEST_TEMPLATE.md`
- Issues: Feature / Bug en `.github/ISSUE_TEMPLATE/`

## Cursor

Reglas en `.cursor/rules/` (siempre: producto y GitHub; TypeScript al abrir `*.ts`). En la entrevista: pide un cambio al Agent, revisa el diff, corre `npm test`, abre un PR.

## Licencia

GPL-3.0. Ver `LICENSE`.
