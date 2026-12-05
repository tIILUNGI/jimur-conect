# Deploy do frontend no Railway

Crie um serviço Railway apontando para este repositório (`front/`) ou defina
`front` como Root Directory. O serviço usa o `Dockerfile` com Nginx.

Configure a variável:

```text
API_ORIGIN=https://<dominio-publico-do-backend>
```

O Nginx encaminha automaticamente `/api/*` para `API_ORIGIN`, mantendo a API
com o mesmo domínio público do frontend para o funcionamento dos cookies de
sessão.

O healthcheck é `/` e as rotas React são suportadas pelo fallback para
`index.html`.
