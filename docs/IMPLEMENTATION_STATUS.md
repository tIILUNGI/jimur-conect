# JIMUR CONECT — Estado de Implementação

> Actualizar este ficheiro em cada fase/tarefa concluída.

## Fase actual

- **Fase 1 — Fundação** (em curso)
- **Tarefa 1.1 concluída**: Importação controlada do starter e consolidação da fundação técnica.
- **Próxima tarefa**: 1.2 — Modelo de identidade/acesso (User, Role, Permission, AuditLog), autenticação segura, RBAC backend, seed de bootstrap institucional.

## Funcionalidades concluídas

- [x] Repositório criado em `C:\Users\us\Documents\Default Project\jimur-conect` (Git inicializado).
- [x] Monorepo pnpm (`apps/web`, `apps/api`, `packages/shared`).
- [x] Docker Compose PostgreSQL 16 local (porta host configurável; default 5433 no `.env.example` por conflito local com 5432).
- [x] Prisma configurado na raiz (`prisma/schema.prisma`) + `db push` técnico validado.
- [x] API NestJS com prefixo `/api/v1`, `ValidationPipe` global, CORS por env, `GET /api/v1/health`.
- [x] Web React + Vite + TypeScript + Tailwind com placeholder institucional PT (sem dados fictícios/funcionalidades simuladas).
- [x] Scripts raiz: `dev`, `build`, `lint`, `typecheck`, `test`, `format`, `db:*`, `prisma:*`.
- [x] Smoke checks: typecheck/lint/test/build OK; health API respondido.

## Funcionalidades incompletas (Fase 1)

- [ ] Autenticação (login, sessão, logout, refresh/rotação conforme desenho).
- [ ] Recuperação segura de palavra-passe (token uso único, expiração, invalidação).
- [ ] Modelo User/Role/Permission/UserRole/RolePermission/AuditLog/PasswordResetToken.
- [ ] RBAC no backend (guards/policies, negação por omissão).
- [ ] Gestão de utilizadores apenas por Director e Secretário Executivo.
- [ ] Auditoria inicial persistente.
- [ ] Testes de integração/auth e testes de permissões.
- [ ] Swagger/OpenAPI.

## Problemas conhecidos / notas técnicas

- `pnpm` não estava instalado; foi instalado `pnpm@10.0.0` globalmente.
- Porta 5432 local já ocupada por instância PostgreSQL existente no host; fundação usa `POSTGRES_PORT=5433` por defeito.
- `packages/shared` tem lint/test placeholder na 1.1 (sem código funcional relevante).
- Avisos de dependências deprecated em subdependências (não bloqueantes na 1.1).
- Prisma Client gerado; modelos de negócio ainda não existem.

## Decisões pendentes (institucionais)

- M.E.O.: campos/fórmulas/classificações (Manual DDJL 2022).
- Categorias e estados oficiais de membro.
- Responsável pela validação institucional de actividades.
- Processo de autorização de despesas.
- Modelos finais e fluxo de submissão de relatórios.
- Regras de privacidade/conservação de dados pessoais.
- Infraestrutura cloud/região/backups/custos.
- Regras para alteração de titulares/criação de novos Administradores Gerais.

## Próximas tarefas

1. **Tarefa 1.2**: esquema Prisma identidade/acesso/auditoria; migração; seed controlado (bootstrap institucional seguro); hashing Argon2id; autenticação e sessões; RBAC guards; auditoria persistente.
2. **Tarefa 1.3**: UI de login, recuperação segura de palavra-passe, gestão de utilizadores (Director/Secretário Executivo), testes integração/e2e críticos.

## Comandos úteis

```bash
pnpm install
copy .env.example .env   # ajustar segredos locais
pnpm db:up
pnpm prisma:push         # fundação técnica; migrar para migrate nas tarefas seguintes
pnpm dev
pnpm lint
pnpm typecheck
pnpm test
pnpm build
```
