# Deploy do frontend no Vercel

1. No Vercel, importa o repositório `jimur-conect`.
2. Framework: **Vite**.
3. Build command: `pnpm build`
4. Output directory: `dist`
5. Install command: `pnpm install`

## Variável de ambiente

```env
VITE_API_URL=https://SEU-BACKEND/api/v1
```

Exemplo:

```env
VITE_API_URL=https://jimur-api.up.railway.app/api/v1
```

## Backend

O backend NestJS **não deve ir para Vercel** nesta versão. Coloca o backend no
Railway (ou outro servidor Node) e define no backend:

```env
NODE_ENV=production
WEB_ORIGIN=https://SEU-FRONTEND.vercel.app
COOKIE_SAME_SITE=none
JWT_ACCESS_SECRET=...
JWT_REFRESH_SECRET=...
DATABASE_URL=...
```

`COOKIE_SAME_SITE=none` é necessário porque frontend e backend ficam em domínios
diferentes.
