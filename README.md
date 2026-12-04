# JIMUR CONECT — Frontend

Frontend oficial da plataforma JIMUR CONECT. Este repositório contém **a landing page pública da JIMUR**, o fluxo de autenticação e toda a intranet administrativa utilizada pelo Director, Secretário Executivo, Tesouraria, Vice-Director e Comissões de Trabalho.

Repositório: `https://github.com/tIILUNGI/jimur-conect.git`

## Responsabilidade deste repositório

O `front` é responsável apenas pela experiência web:

- apresentação institucional pública;
- login, recuperação e alteração de palavra-passe;
- dashboards por perfil;
- gestão visual de membros, organização e comissões;
- planeamento e acompanhamento de actividades;
- reuniões, actas, presenças e correspondência;
- M.E.O., relatórios, notificações e auditoria;
- navegação, permissões de interface, formulários, gráficos e exportações.

As regras de segurança, validação definitiva, permissões e persistência pertencem ao backend. O frontend nunca deve ser tratado como fonte de autorização.

## Tecnologias

- React 19 + TypeScript
- Vite 6
- React Router 7
- Axios
- React Hook Form e Zod
- TanStack Query
- Tailwind CSS
- Recharts
- Lucide React
- XLSX para importação/exportação de membros

## Estrutura

```text
front/
├── public/
│   └── images/                  # Fotografias, logótipos e imagens da landing page
├── src/
│   ├── app/                    # Composição da aplicação e rotas
│   ├── components/ui/          # Button, Card, Panel, Badge, Input, headers e UI base
│   ├── features/
│   │   ├── landing/            # Landing page pública e galeria
│   │   ├── authentication/     # Login, sessão e recuperação
│   │   ├── dashboard/          # Dashboards por perfil
│   │   ├── committees/         # Espaço operacional das comissões
│   │   ├── members/            # Cadastro e importação de membros
│   │   ├── organization/       # Comissões, classes e liderança
│   │   ├── activities/         # Programas, execução e revisão
│   │   ├── secretariat/        # Secretariado Executivo
│   │   ├── statistics/         # M.E.O. e estatísticas
│   │   ├── reports/            # Relatórios institucionais
│   │   ├── finance/            # Tesouraria autorizada
│   │   ├── treasury/           # Quotas, fundos e prestações
│   │   ├── documents/          # Arquivo documental
│   │   ├── notifications/      # Notificações
│   │   ├── audit/              # Auditoria
│   │   └── users/              # Utilizadores e perfis
│   ├── layouts/                # Shell autenticado da aplicação
│   ├── lib/                    # Cliente API, formatação e utilitários
│   └── routes/                 # Rotas protegidas
├── index.html                  # Entrada Vite
├── vite.config.ts              # Proxy `/api` para o backend
├── package.json
└── tsconfig.json
```

## Requisitos

- Node.js 20 ou superior
- pnpm 10 ou superior
- Backend JIMUR CONECT a correr em `http://localhost:3000`

## Instalação e desenvolvimento

```bash
pnpm install
pnpm dev
```

Aplicação: `http://localhost:5173`

O Vite encaminha automaticamente `/api/*` para `http://localhost:3000`. Para outro endereço, altere `front/vite.config.ts` ou configure o proxy do ambiente de deploy.

## Scripts

```bash
pnpm dev       # Servidor de desenvolvimento
pnpm build     # Typecheck e build de produção
pnpm preview   # Pré-visualização do build
pnpm typecheck # Verificação TypeScript
pnpm lint      # ESLint
pnpm test      # Testes Vitest
```

## Rotas principais

### Área pública

- `/` — landing page institucional;
- `/galeria` — galeria pública;
- `/login` — autenticação;
- `/recuperar-palavra-passe` — recuperação de acesso.

### Área privada

- `/app` — dashboard;
- `/app/membros` — membros;
- `/app/organizacao` — organização;
- `/app/comissoes/:id` — espaço da comissão;
- `/app/actividades` — actividades;
- `/app/secretariado` — reuniões, actas e correspondência;
- `/app/estatisticas` — M.E.O.;
- `/app/relatorios` — relatórios;
- `/app/utilizadores` — utilizadores autorizados;
- `/app/auditoria` — histórico de operações.

## Integração com o backend

O cliente HTTP está em `src/lib/api.ts` e usa a base `/api/v1`. A sessão usa cookies seguros de access/refresh token. O backend deve configurar `WEB_ORIGIN=http://localhost:5173` durante o desenvolvimento.

Para alterar a URL em produção, configure o reverse proxy ou altere a base usada pelo cliente API. Não coloque segredos JWT, palavras-passe ou dados reais de membros neste repositório.

## Landing page

A landing page é parte oficial deste repositório e inclui identidade visual JIMUR, programas, grupos, corpo executivo, galeria, contactos e chamadas para acção. Imagens devem ser colocadas em `public/images` e referenciadas com caminhos absolutos, por exemplo `/images/logo-jimur.svg`.

## Convenções

- Componentes reutilizáveis ficam em `src/components/ui`.
- Funcionalidades novas devem ser organizadas por domínio em `src/features`.
- Textos institucionais devem manter a terminologia oficial JIMUR.
- Alterações de permissões devem ser implementadas e validadas no backend; no frontend apenas controlamos a visibilidade.
- Antes de abrir um pull request, executar `pnpm typecheck` e `pnpm build`.
