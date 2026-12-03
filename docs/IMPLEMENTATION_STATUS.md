# JIMUR CONECT — Estado de Implementação

> Actualizar este ficheiro em cada fase/tarefa concluída.

## Fase actual

- **Fase 1 — Fundação + Identidade/Acesso** (em curso, núcleo funcional entregue)
- Concluído: Tarefa 1.1 (fundação) e Tarefa 1.2 (base auth/RBAC/admin/auditoria).
- Em falta na Fase 1: endurecimento (rate limiting, CSRF conforme estratégia, testes integração/e2e auth, Swagger completo, UX de alteração obrigatória de palavra-passe no primeiro acesso, gestão de perfis/permissões UI avançada, limpeza de placeholders).

## Funcionalidades concluídas

- [x] Monorepo pnpm, Docker Postgres, Prisma, scripts, lint/typecheck/test/build.
- [x] Schema Prisma: `User`, `Role`, `Permission`, `UserRole`, `RolePermission`, `Session`, `PasswordResetToken`, `AuditLog`.
- [x] Seed controlado por env: cria roles `DIRECTOR` e `SECRETARIO_EXECUTIVO` (Admins Gerais) e permissões base; bootstrap opcional de contas via `ADMIN_BOOTSTRAP_*`.
- [x] Auth backend: login, logout, refresh (rotação), me, recuperação por token de uso único, confirmação, alteração de palavra-passe.
- [x] Palavras-passe com Argon2id; nunca expostas.
- [x] RBAC backend: `JwtAuthGuard` + `PermissionsGuard`, negação por omissão, `@Public`, `@RequirePermissions`.
- [x] Gestão de utilizadores (API): listar, criar, editar, suspender, reactivar, iniciar reposição — restrita a `users.manage`.
- [x] Auditoria persistente para eventos auth/admin principais.
- [x] Swagger em `/api/docs`.
- [x] Frontend: login, recuperação de palavra-passe, layout autenticado, painel base, gestão de utilizadores (Admins Gerais).
- [x] Verificação: `pnpm typecheck`, `pnpm lint`, `pnpm test`, `pnpm build` passam.

## Funcionalidades incompletas

### Fase 1 (restante)
- [ ] Fluxo UI dedicado para alteração obrigatória de palavra-passe no primeiro acesso (backend já suporta `mustChangePassword`).
- [ ] Rate limiting / protecção brute force no login.
- [ ] Política CSRF/cookies endurecida para produção (Secure/SameSite configurável, CSRF token se necessário).
- [ ] Testes de integração API para auth/RBAC/recuperação/auditoria.
- [ ] Testes e2e Playwright para login e gestão de utilizadores.
- [ ] UI de auditoria e gestão de perfis/permissões mais completa.
- [ ] Melhorar mensagens/UX mobile e acessibilidade.

### Fases seguintes
- [ ] Fase 2: Organização, membros, cargos, comissões, mandatos.
- [ ] Fase 3: Secretariado Executivo (reuniões, actas, correspondência, arquivo).
- [ ] Fase 4: Actividades (PENDENTE/REALIZADA/NÃO REALIZADA, justificações, evidências, histórico, relatórios).
- [ ] Fase 5: Tesouraria e património.
- [ ] Fase 6: M.E.O. (após validação Manual DDJL 2022) e relatórios.
- [ ] Fase 7: Qualidade, segurança, backups, deploy.

## Problemas conhecidos / notas

- Porta 5432 ocupada por Postgres local no host; dev usa `POSTGRES_PORT=5433`.
- `.env` local contém credenciais de bootstrap **apenas para desenvolvimento** (gitignored). Alterar antes de qualquer ambiente real.
- Recuperação de palavra-passe em dev regista token no console do servidor (não fazer em produção); resposta API é neutra.
- `packages/shared` lint/test ainda placeholders.
- Permissões ainda mínimas (`users.manage`, `users.view`, `audit.view`); expandir por módulo nas fases seguintes.
- Criação de novos Administradores Gerais está tecnicamente possível via atribuição de role, mas **deve ser restringida por validação institucional** (pendência Adenda/Caderno secção 17).

## Decisões pendentes (institucionais)

- M.E.O.: campos/fórmulas/classificações (Manual DDJL 2022).
- Categorias e estados oficiais de membro.
- Responsável pela validação institucional de actividades.
- Processo de autorização de despesas.
- Modelos finais e fluxo de submissão de relatórios.
- Regras de privacidade/conservação de dados pessoais.
- Infraestrutura cloud/região/backups/custos.
- Regras para alteração de titulares/criação de novos Administradores Gerais.

## Comandos úteis

```bash
pnpm install
copy .env.example .env
pnpm db:up
pnpm prisma:push
pnpm prisma:seed
pnpm dev          # api + web
pnpm lint
pnpm typecheck
pnpm test
pnpm build
```

Credenciais dev seed (apenas local, alterar): `director@jimur.local` / `Director@2026!Temp`, `secretario@jimur.local` / `Secretario@2026!Temp` (ambos com `mustChangePassword=true`).
