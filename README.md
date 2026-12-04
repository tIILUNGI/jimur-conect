# JIMUR CONECT — Frontend

Frontend da plataforma JIMUR CONECT, incluindo a landing page pública, autenticação e painéis administrativos.

## Desenvolvimento

```bash
pnpm install
pnpm dev
```

O frontend espera a API em `/api/v1`, configurada pelo proxy do Vite.

Caderno técnico e operacional do **JIMUR CONECT** — sistema privado de gestão organizacional da **JIMUR (Juventude da Igreja Metodista Unida de Redentor)**.

> **Estado**: MVP funcional em evolução. O núcleo das fases 1–6 está implementado; a fase 7 (hardening final, testes e2e completos, backup/restauro validado, CI/CD e deploy) está parcialmente pendente.

---

## 1. Visão geral

O JIMUR CONECT reúne, numa única plataforma:

- **Landing page pública** institucional da JIMUR, com identidade visual, programas, grupos, corpo executivo, galeria e contactos.
- **Intranet privada** para gestão organizacional: utilizadores, membros, organização, actividades, secretariado, tesouraria, património, relatórios, estatística, notificações e definições.
- **API REST** segura com autenticação, RBAC, auditoria, validação e documentação Swagger.

### Princípios

- **Segurança por defeito**: autenticação e autorização no backend; frontend não é fonte de confiança.
- **Privacidade**: dados reais de membros não devem ser commitados; segredos ficam fora do Git.
- **Sem invenção institucional**: regras/indicadores oficiais pendentes (ex.: M.E.O. Manual DDJL 2022) ficam marcados como `PENDENTE_VALIDATION`.
- **Rastreabilidade**: auditoria para operações sensíveis.

---

## 2. Stack tecnológica

| Camada | Tecnologia |
|---|---|
| Monorepo | pnpm workspaces (`apps/*`, `packages/*`) |
| Frontend | React 19, TypeScript, Vite 6, React Router 7, TanStack Query, React Hook Form, Zod, Tailwind CSS, Recharts, Lucide |
| Backend | Node.js, NestJS 10, TypeScript, Passport JWT, class-validator/transformer, Swagger |
| Base de dados | PostgreSQL 16 + Prisma 6 |
| Autenticação | Argon2id, JWT access/refresh em cookies, recuperação de palavra-passe por token de uso único |
| Segurança | Helmet, Throttler, verificação de origem em mutações, CORS com credenciais, RBAC por permissões |
| Infra local | Docker Compose (Postgres) |
| CI | GitHub Actions (`.github/workflows/ci.yml`) |

---

## 3. Estrutura do repositório

```text
.
├── .github/workflows/ci.yml          # CI: install, prisma generate, lint, typecheck, test, build
├── apps/
│   ├── api/                          # NestJS API
│   │   └── src/
│   │       ├── activities/           # Actividades, programas, revisão/execução
│   │       ├── assets/               # Património e movimentações
│   │       ├── audit/                # Consulta de auditoria
│   │       ├── auth/                 # Login, refresh, logout, me, recuperação/alteração de senha
│   │       ├── common/               # Prisma, guards, decorators, filtros/utilitários
│   │       ├── dashboard/            # Resumo do dashboard
│   │       ├── finance/              # Orçamentos, rubricas, transacções, resumo
│   │       ├── members/              # Membros
│   │       ├── modules/app.module.ts # Composição principal da API
│   │       ├── notifications/        # Notificações in-app
│   │       ├── organization/         # Comissões, classes, liderança, workspace
│   │       ├── rbac/                 # Permissões e papéis
│   │       ├── reports/              # Relatórios e export CSV
│   │       ├── secretariat/          # Reuniões, presenças, actas, correspondência, documentos
│   │       ├── statistics/           # Estatísticas/indicadores
│   │       ├── uploads/              # Upload privado de ficheiros
│   │       └── users/                # Gestão de utilizadores
│   └── web/                          # React + Vite
│       ├── public/images/            # Imagens da landing/galeria/logotipo
│       └── src/
│           ├── app/App.tsx           # Rotas
│           ├── components/ui/        # Componentes base
│           ├── features/             # Módulos por domínio
│           ├── layouts/AppLayout.tsx # Shell da intranet
│           ├── lib/api.ts            # Cliente HTTP
│           └── routes/ProtectedRoute.tsx
├── docs/                             # Caderno técnico, adenda, estado de implementação
├── prisma/
│   ├── schema.prisma                 # Modelo de dados
│   └── seed.ts                       # Seed/bootstrap (quando configurado)
├── scripts/backup-db.ps1             # Script de backup PostgreSQL
├── docker-compose.yml                # Postgres local
├── .env.example                      # Variáveis de ambiente de exemplo
└── package.json                      # Scripts do monorepo
```

---

## 4. Módulos funcionais

### 4.1 Público (sem autenticação)

| Rota | Descrição |
|---|---|
| `/` | Landing page institucional da JIMUR |
| `/galeria` | Galeria completa de fotografias, com abertura ampliada/lightbox |
| `/login` | Entrada na plataforma privada |
| `/recuperar-palavra-passe` | Pedido/confirmação de recuperação de palavra-passe |

A landing page inclui: hero com carrossel, quem somos, visão/objectivo/tema, números JIMUR, programas, programa semanal, grupos, citação, galeria, testemunhos, eventos, Corpo Executivo, CTA, notícias/conteúdos e footer com contactos.

### 4.2 Intranet privada (autenticada)

| Rota | Módulo | Finalidade |
|---|---|---|
| `/app` | Dashboard | Resumo executivo e indicadores |
| `/app/membros` | Membros | Registo, pesquisa, edição e gestão de membros |
| `/app/organizacao` | Organização | Comissões, classes, liderança/cargos |
| `/app/comissoes/:id` | Espaço da comissão | Resumo, membros, actividades e relatórios da comissão |
| `/app/actividades` | Actividades | Planeamento, execução, revisão e relatórios por comissão |
| `/app/secretariado` | Secretariado | Reuniões, presenças, actas, correspondência, arquivo documental |
| `/app/tesouraria` | Tesouraria | Orçamentos, rubricas, transacções e resumo financeiro |
| `/app/patrimonio` | Património | Bens e movimentações |
| `/app/estatistica` | Estatística | Indicadores e visão estatística (M.E.O. oficial pendente) |
| `/app/relatorios` | Relatórios | Consulta e exportação CSV |
| `/app/notificacoes` | Notificações | Notificações in-app |
| `/app/utilizadores` | Utilizadores | Gestão de contas/perfis (restrita a Admins Gerais) |
| `/app/definicoes` | Definições | Configurações e área administrativa |
| `/alterar-palavra-passe` | Segurança | Alteração obrigatória no primeiro acesso / fluxo de senha |

---

## 5. API REST

- **Base**: `/api/v1`
- **Swagger**: `/api/docs`
- **Health**: `GET /api/v1/health` (público)

### 5.1 Módulos/endpoints principais

| Módulo | Base | Endpoints representativos |
|---|---|---|
| Auth | `/auth` | `POST /login`, `POST /refresh`, `POST /logout`, `GET /me`, `POST /password-recovery/request`, `POST /password-recovery/confirm`, `POST /change-password` |
| Users | `/users` | `GET /`, `GET /meta/roles`, `GET/:id`, `POST /`, `PATCH/:id`, `POST/:id/suspend`, `POST/:id/activate`, `POST/:id/password-reset/initiate` |
| Members | `/members` | `GET /`, `GET/:id`, `POST /`, `PATCH/:id`, `DELETE/:id` |
| Organization | `/committees`, `/classes`, `/leadership` | CRUD, `/committees/mine`, `/committees/:id/workspace`, gestão de membros de comissão |
| Activities | `/activities` | listagem/detalhe, criação/edição, `execution-status`, `review-status`, programas, relatório por comissão |
| Secretariat | `/meetings`, `/minutes`, `/correspondence`, `/documents` | CRUD e presenças/actas/correspondência/documentos |
| Finance | `/finance` | `summary`, `budgets`, `budgets/:id/items`, `transactions` |
| Assets | `/assets` | CRUD de bens e `POST/:id/movements` |
| Reports | `/reports` | `GET /`, `GET /export/csv`, `GET/:id`, `POST /` |
| Statistics | `/statistics` | `GET /overview` |
| Notifications | `/notifications` | `GET /`, `POST/:id/read`, `POST /read-all` |
| Uploads | `/uploads` | `POST /`, `GET/:id/meta`, `GET/:id` |
| Audit | `/audit` | consulta de registos de auditoria |
| Dashboard | `/dashboard` | `GET /summary` |

> A lista acima é representativa; a referência completa e actualizada está no Swagger em `/api/docs`.

---

## 6. Modelo de dados (Prisma)

### Enums principais

`UserStatus`, `AuditOutcome`, `MemberStatus`, `ActivityType`, `ActivityExecutionStatus`, `ActivityReviewStatus`, `ActivityProgramType`, `ActivityProgramStatus`, `MeetingStatus`, `CorrespondenceType`, `CorrespondenceStatus`, `FinancialType`, `AssetStatus`, `NotificationStatus`, `StoredFileKind`.

### Modelos principais

- **Identidade e acesso**: `User`, `Role`, `Permission`, `UserRole`, `RolePermission`, `Session`, `PasswordResetToken`, `AuditLog`.
- **Organização**: `Organization`, `ClassGroup`, `Committee`, `CommitteeMember`, `LeadershipAssignment`.
- **Membros**: `Member`, `MemberEvent`.
- **Actividades**: `ActivityProgram`, `Activity`, `ActivityStatusHistory`, `ActivityAttachment`.
- **Secretariado**: `Meeting`, `Attendance`, `Minutes`, `Correspondence`, `DocumentRecord`.
- **Finanças**: `Budget`, `BudgetItem`, `FinancialTransaction`.
- **Património**: `Asset`, `AssetMovement`.
- **Relatórios e notificações**: `Report`, `Notification`.
- **Ficheiros**: `StoredFile`.

---

## 7. Autenticação, RBAC e segurança

### Autenticação

- Login com email e palavra-passe.
- Hash de palavra-passe com **Argon2id**.
- Sessões/tokens com **access + refresh** em cookies.
- `GET /auth/me` para contexto do utilizador autenticado.
- Recuperação de palavra-passe por token de uso único.
- Alteração de palavra-passe; primeiro acesso pode exigir alteração.

### RBAC

Permissões centrais (`permissions.constants.ts`):

- `users.manage`, `users.view`, `audit.view`
- `members.view`, `members.manage`
- `organization.view`, `organization.manage`
- `activities.view`, `activities.manage`, `activities.review`
- `secretariat.view`, `secretariat.manage`
- `finance.view`, `finance.manage`
- `assets.view`, `assets.manage`
- `reports.view`, `reports.manage`
- `statistics.view`, `statistics.manage`
- `notifications.view`

Papéis seed/previstos: `DIRECTOR`, `SECRETARIO_EXECUTIVO`, `VICE_DIRECTOR`, `TESOUREIRO`, `SECRETARIO_COMISSAO`, `VICE_SECRETARIO`, `COLABORADOR`, `CONSELHEIRO`.

### Adenda v1.2 — Gestão de utilizadores

- **Administradores Gerais**: apenas Director e Secretário Executivo.
- Podem criar/editar/suspender/reactivar contas e iniciar reposição de palavra-passe.
- Palavras-passe nunca são exibidas nem recuperáveis em texto simples.
- Credencial temporária deve exigir alteração no primeiro acesso.
- Gestão de contas não concede acesso automático a todos os dados.

### Controles de segurança implementados

- `JwtAuthGuard` e `PermissionsGuard` globais (com rotas públicas marcadas explicitamente).
- `ThrottlerGuard` global e limites mais estritos em auth.
- Helmet.
- CORS com `credentials: true` e origem configurada por `WEB_ORIGIN`.
- Verificação de `Origin/Referer` em mutações com cookies.
- Validação global com `ValidationPipe` (`whitelist`, `forbidNonWhitelisted`, `transform`).
- Auditoria de acções sensíveis.

---

## 8. Variáveis de ambiente

Base: `.env.example`

```env
# Base de dados
POSTGRES_DB=jimur_conect
POSTGRES_USER=jimur
POSTGRES_PASSWORD=change_me_locally
POSTGRES_PORT=5433

# API
DATABASE_URL=postgresql://jimur:change_me_locally@localhost:5433/jimur_conect?schema=public
API_PORT=3000
WEB_ORIGIN=http://localhost:5173

# Auth
JWT_ACCESS_SECRET=replace_with_long_random_access_secret
JWT_REFRESH_SECRET=replace_with_long_random_refresh_secret
JWT_ACCESS_TTL=15m
JWT_REFRESH_TTL=7d

# Uploads privados
STORAGE_DIR=./storage

# Ambiente
NODE_ENV=development

# Bootstrap inicial (ambiente controlado)
ADMIN_BOOTSTRAP_DIRECTOR_EMAIL=director@exemplo.local
ADMIN_BOOTSTRAP_DIRECTOR_PASSWORD=ALTERAR_PALAVRA_PASSE_FORTE
ADMIN_BOOTSTRAP_DIRECTOR_NAME=Director JIMUR
ADMIN_BOOTSTRAP_SECRETARIO_EMAIL=secretario@exemplo.local
ADMIN_BOOTSTRAP_SECRETARIO_PASSWORD=ALTERAR_PALAVRA_PASSE_FORTE
ADMIN_BOOTSTRAP_SECRETARIO_NAME=Ebenezer Cangondo
```

> Em produção, substituir todos os segredos, restringir origens, configurar HTTPS/cookies seguros, storage privado e políticas de backup.

---

## 9. Execução local

### Pré-requisitos

- Node.js LTS
- pnpm (`corepack enable` recomendado)
- Docker Desktop

### Instalação e arranque

```bash
pnpm install
cp .env.example .env
pnpm db:up
pnpm prisma:push
pnpm prisma:seed      # opcional/conforme ambiente
pnpm dev
```

### URLs

- Web: http://localhost:5173
- Landing: http://localhost:5173/
- Galeria: http://localhost:5173/galeria
- Login: http://localhost:5173/login
- API: http://localhost:3000/api/v1
- Swagger: http://localhost:3000/api/docs
- Health: http://localhost:3000/api/v1/health

### Credenciais de desenvolvimento (ambiente local controlado)

| Perfil | Email | Palavra-passe |
|---|---|---|
| Director | `director@jimur.local` | `Director@2026!Temp` |
| Secretário Executivo | `secretario@jimur.local` | `Secretario@2026!Temp` |

> Contas de desenvolvimento; podem exigir alteração de palavra-passe no primeiro acesso. Não usar em produção.

---

## 10. Scripts úteis

### Raiz

```bash
pnpm dev              # API + Web em paralelo
pnpm build            # Build de todos os workspaces
pnpm lint             # Lint
pnpm typecheck        # Typecheck
pnpm test             # Testes
pnpm db:up            # Sobe Postgres
pnpm db:down          # Para Postgres
pnpm prisma:generate  # Gera Prisma Client
pnpm prisma:push      # Sincroniza schema com DB
pnpm prisma:migrate   # Migrations em desenvolvimento
pnpm prisma:seed      # Seed
```

### API

```bash
pnpm --filter @jimur/api dev
pnpm --filter @jimur/api build
pnpm --filter @jimur/api typecheck
pnpm --filter @jimur/api test
```

### Web

```bash
pnpm --filter @jimur/web dev
pnpm --filter @jimur/web build
pnpm --filter @jimur/web typecheck
pnpm --filter @jimur/web test
```

---

## 11. CI, backup e operação

### CI

Workflow: `.github/workflows/ci.yml`
- Checkout, Node + pnpm, install
- `prisma generate`
- `lint`, `typecheck`, `test`
- build web

### Backup

Script: `scripts/backup-db.ps1`

Recomenda-se validar restauro periodicamente e definir política de retenção/armazenamento seguro antes de produção.

---

## 12. Estado de implementação e gaps

### Implementado

- Monorepo, Docker/Postgres, Prisma, Auth, RBAC, auditoria, Swagger.
- Módulos principais: utilizadores, membros, organização, actividades, secretariado, tesouraria, património, relatórios, estatística base, notificações, dashboard.
- Landing page pública com identidade JIMUR, galeria, programa semanal, grupos e corpo executivo.
- Uploads privados (base), export CSV, notificações por evento (base), CI e script de backup.

### Pendente / a endurecer

- Uploads ponta-a-ponta por módulo (UI, autorização por entidade, quotas/scan/política).
- Exportações PDF/Excel completas e modelos institucionais finais.
- Testes integração/e2e com DB de teste/Playwright.
- CSRF/cookies/CSP/headers conforme deployment, gestão de segredos, observabilidade.
- Backups/restauro testados, CI/CD de deploy, infraestrutura/região.
- Scoping fino por comissão/propriedade em todos os endpoints onde aplicável.
- **M.E.O. oficial**: aguarda Manual DDJL 2022 — não implementar por suposição.

---

## 13. Segurança e boas práticas

- Não commitar `.env`, segredos, dumps, ficheiros privados ou dados reais de membros.
- Usar palavras-passe fortes e rotação de segredos.
- Aplicar princípio do menor privilégio nas permissões.
- Validar e auditar uploads e acções sensíveis.
- Tratar conteúdo externo/ficheiros carregados como dados não confiáveis.
- Em produção: HTTPS, cookies `Secure`/`SameSite` adequados, proxy confiável, backups cifrados e monitorização.

---

## 14. Documentação relacionada

- `docs/ADENDA_GESTAO_UTILIZADORES_v1.2.md`
- `docs/IMPLEMENTATION_STATUS.md`
- `docs/JIMUR_CONECT_Requisitos_Caderno_Tecnico_v1.1.docx` (se presente)
- Swagger runtime: `/api/docs`
