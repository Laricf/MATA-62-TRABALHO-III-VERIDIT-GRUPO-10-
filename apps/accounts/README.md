# Serviço de Contas (accounts)

Serviço NestJS responsável pelo cadastro de usuários (REQ-01) e pelo login com emissão de JWT (REQ-03). A validação do token, o logout e a revogação do `jti` ficam no API Gateway (ADR-0007).

## Stack e organização

- NestJS 12, TypeScript 6, Vitest 4, ESM.
- `src/domain/`: entidades, tipos, erros e portas abstratas.
- `src/application/`: casos de uso (`CreateAccountService`, `LoginService`).
- `src/infra/`: controllers, DTOs, repositório JSON, hasher, gerador de JWT, filtro e módulo.

## Endpoints

| Método | Rota          | Acesso  | Resposta                                           |
| ------ | ------------- | ------- | -------------------------------------------------- |
| `POST` | `/accounts`   | Público | `201` com `AccountResponseDto`                     |
| `POST` | `/auth/login` | Público | `201` com `AuthResponseDto` (a Fase 2 prevê `200`) |

### Cadastro

```http
POST /accounts
Content-Type: application/json

{
  "name": "Maria Silva",
  "email": "maria@example.com",
  "password": "Senha@123",
  "cpf": "123.456.789-09",
  "type": "COMMON"
}
```

Para `LAWYER`, envie também `oab`. A resposta não expõe `password` nem `passwordHash`.

### Login

```http
POST /auth/login
Content-Type: application/json

{
  "email": "joao@example.com",
  "password": "000000"
}
```

A resposta contém `accessToken`, `tokenType`, `expiresIn` e os dados da conta em `accountResponseDto`.

## Tipos de conta

- `COMMON`: apenas os dados básicos.
- `LAWYER`: exige `oab`.

O registro declarativo fica em `src/domain/account-type.ts`. A entrada usa o nome do tipo e a resposta usa o código numérico.

## Configuração

Variáveis lidas pelo serviço:

- `ACCOUNTS_SERVICE_PORT` (padrão `3001`)
- `JWT_SECRET` (obrigatória, mínimo de 32 caracteres; vem do `.env` da raiz)
- `JWT_EXPIRATION` (segundos; padrão `1200`)
- `FRONTEND_URL` (CORS; padrão `http://localhost:3000`)

Os scripts carregam `../../.env` e, opcionalmente, `apps/accounts/.env` para sobrescritas locais. Não duplique `JWT_SECRET` no `.env` do app.

## Como rodar

```bash
pnpm install
node ./scripts/create-env.cjs   # na raiz do monorepo
pnpm --filter accounts start:dev
```

## Testes

```bash
pnpm --filter accounts test
pnpm --filter accounts test:e2e
pnpm --filter accounts lint
pnpm --filter accounts build
```

## Dívidas conhecidas

- Persistência mockada em `database/seed.json`, carregada em memória; contas criadas em runtime são perdidas ao reiniciar.
- `PlaceholderPasswordHasher` compara senha em texto puro; bcrypt entra na Fase 2.
- A política de senha (`domain/password-policy.ts`) ainda não é aplicada no cadastro; entra na Fase 2.
- O login responde `201`; a Fase 2 prevê `200`.
- As portas de recuperação de senha existem apenas como preparação para a Fase 3.
- O seed de demonstração usa `joao@example.com` / `000000`.
