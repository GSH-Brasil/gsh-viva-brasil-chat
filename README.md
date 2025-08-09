# GSH Viva Português Chat (Vercel)

Projeto mínimo para habilitar um chat de prática de português com a API da OpenAI.

## Variáveis de ambiente (Vercel → Settings → Environment Variables)
- `OPENAI_API_KEY` (obrigatório) — sua chave secreta da OpenAI
- `ALLOWED_ORIGIN` (opcional) — origem permitida para CORS (ex: `https://www.globalspeakhub.com`)
- `ACCESS_PASSWORD` (opcional) — senha simples para proteger a API

## Endpoints
- `POST /api/chat` — body JSON: `{ "message": "texto", "history": [{role, content}, ...] }`

## Deploy rápido
1. Faça upload desta pasta para o Vercel (https://vercel.com/new → arraste a pasta).
2. Adicione as variáveis de ambiente.
3. Faça um redeploy e use a URL gerada.

## Frontend
A página em `/public/index.html` é estática e permite apontar para sua API.
