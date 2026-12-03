# JIMUR CONECT

Sistema privado de gestão organizacional da **JIMUR — Juventude Metodista Unida de Redentor**.

## Estado actual

Este repositório está em construção por fases (ver Caderno Técnico v1.2 e `docs/ADENDA_GESTAO_UTILIZADORES_v1.2.md`). A autenticação e as permissões no backend são obrigatórias antes de qualquer utilização com dados reais.

## Stack (objectivo)

- Monorepo: **pnpm** workspaces (`apps/*`, `packages/*`)
- Frontend: React + TypeScript + Vite
- Backend: Node.js + NestJS + TypeScript (API REST `/api/v1`)
- Base de dados: PostgreSQL + Prisma
- Infra local: Docker Compose

## Pré-requisitos

- Node.js (recomendado LTS compatível com o projecto)
- **pnpm** (activado via `corepack enable` ou instalação global)
- Docker Desktop (para PostgreSQL local)

## Início rápido (desenvolvimento)

1. Copiar `.env.example` para `.env` e ajustar segredos/credenciais locais.
2. Instalar dependências: `pnpm install`
3. Subir base de dados: `pnpm db:up`
4. Gerar cliente Prisma: `pnpm prisma:generate` (após configurar schema)
5. Executar em desenvolvimento: `pnpm dev`

## Documentação

- `docs/ADENDA_GESTAO_UTILIZADORES_v1.2.md` — regras de Administradores Gerais e reposição de palavra-passe.
- `docs/IMPLEMENTATION_STATUS.md` — acompanhamento de fases (actualizar conforme o trabalho avança).

## Segurança

- Nunca commitar `.env`, segredos ou dados reais de membros.
- Palavras-passe devem ser armazenadas apenas como hash forte; nenhum administrador pode ver palavras-passe em texto simples.
- Autorização deve ser aplicada no backend (não apenas no frontend).
