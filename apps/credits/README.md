# Serviço de Créditos e Pagamentos — Veridit

Serviço do ecossistema Veridit responsável pela gestão do catálogo de pacotes de créditos, fluxo de compra, pagamento (Mercado Pago e Pix), controle de saldo, reserva/débito de créditos para execução de registros e notificação por mensageria.

---

## Arquitetura

O serviço segue o padrão **Ports & Adapters (Arquitetura Hexagonal)**:

```
src/
├── domain/                  # Entidades de negócio, regras, políticas, erros e portas
│   ├── ports/               # Interfaces/classes abstratas dos repositórios e gateways
│   ├── billing-data.type.ts # Tipo com dados de faturamento
│   ├── credit-balance.entity.ts
│   ├── credit-package.entity.ts
│   ├── credit-reservation.entity.ts
│   ├── purchase.entity.ts
│   └── errors.ts            # Exceções de domínio
├── application/             # Casos de Uso (Application Services)
│   ├── list-packages.service.ts
│   ├── create-purchase.service.ts
│   ├── confirm-payment.service.ts
│   ├── get-balance.service.ts
│   ├── list-purchases.service.ts
│   ├── reserve-credit.service.ts
│   ├── commit-reservation.service.ts
│   ├── release-reservation.service.ts
│   └── expire-reservations.service.ts
├── infra/                   # Adaptadores de infraestrutura e camada HTTP
│   ├── controllers/         # CreditsController e HealthController
│   ├── dtos/                # DTOs de entrada e saída
│   ├── filters/             # CreditsExceptionFilter para mapeamento HTTP de erros de domínio
│   ├── guards/              # UserIdGuard para validação do header X-User-Id
│   ├── gateways/            # Adaptadores de Gateway de Pagamento (Mock / suporte a Mercado Pago)
│   ├── queue/               # Publicadores de fila de e-mail (In-Memory / RabbitMQ)
│   ├── repositories/        # Repositórios concretos (In-Memory / suporte a Prisma)
│   └── schedulers/          # Schedulers (Expiração de reservas expiradas - ADR-011)
├── app.module.ts
├── credits.module.ts
└── main.ts
```

---

## Tecnologias Utilizadas

- **Node.js** & **TypeScript**
- **NestJS** (Framework HTTP, Injeção de Dependências e Scheduling)
- **class-validator** & **class-transformer** (Validação de DTOs)
- **Vitest** & **Supertest** (Testes unitários e End-to-End)

---

## Funcionalidades Implementadas

### 1. Catálogo de Pacotes (D2)
- Pacotes de créditos configuráveis como dados (ex: Básico, Médio e Premium).
- Endpoint para listagem de pacotes disponíveis (`GET /credits/packages`).

### 2. Fluxo de Compra e Pagamento (REQ 05, REQ 06, ADR-008)
- Criação de compras associadas ao usuário (`POST /credits/purchases`) com validação completa de dados de faturamento (CPF, CEP, etc.).
- Suporte a dois métodos de pagamento:
  - **Mercado Pago**: Checkout externo com link de redirecionamento.
  - **Pix**: Geração de QR Code e chave Pix dinâmica.
- Status da compra: `PENDING`, `PAID`, `CANCELLED`, `EXPIRED`.

### 3. Confirmação de Pagamento via Webhook e Mensageria (ADR-008, ADR-012)
- Recebimento de Webhook de confirmação (`POST /credits/webhooks/payment`).
- Processamento idempotente: garante que pagamentos duplicados não alterem o saldo mais de uma vez.
- Crédito automático no saldo do usuário (`CreditBalance`).
- Publicação de evento de envio de e-mail (`email.requested`) na exchange `veridit.notifications` do RabbitMQ.

### 4. Gestão de Saldo e Reservas de Crédito (ADR-011)
- Consulta de saldo disponível e reservado (`GET /credits/balance`).
- **Reserva de crédito** (`POST /credits/reservations`): move 1 crédito de `disponível` para `reservado` ao iniciar um registro.
- **Confirmação/Commit** (`POST /credits/reservations/:id/commit`): debita permanentemente o crédito reservado após conclusão do registro com sucesso.
- **Liberação/Release** (`POST /credits/reservations/:id/release`): restaura o crédito para `disponível` em caso de falha no registro.
- **Expiração Automática**: Scheduler interno responsável por liberar automaticamente reservas expiradas (TTL configurável via `RESERVATION_TTL_MINUTES`).

### 5. Autenticação e Segurança (ADR-007)
- Uso de `X-User-Id` injetado pelo API Gateway para identificação segura do usuário.
- Rejeição com HTTP `401 Unauthorized` em endpoints autenticados quando o header não for informado.

---

## Endpoints da API

| Método | Rota | Autenticação (`X-User-Id`) | Descrição |
|---|---|---|---|
| `GET` | `/health` | Não | Verificação de saúde da aplicação |
| `GET` | `/credits/packages` | Sim | Listagem dos pacotes de crédito |
| `POST` | `/credits/purchases` | Sim | Criação de compra e geração de cobrança |
| `GET` | `/credits/purchases` | Sim | Histórico de compras do usuário |
| `POST` | `/credits/webhooks/payment` | Não | Webhook de confirmação de pagamento pelo provedor |
| `GET` | `/credits/balance` | Sim | Consulta de saldo (disponível e reservado) |
| `POST` | `/credits/reservations` | Sim | Reserva 1 crédito para início de registro |
| `POST` | `/credits/reservations/:id/commit` | Sim | Confirma o débito do crédito reservado |
| `POST` | `/credits/reservations/:id/release` | Sim | Libera a reserva e devolve o crédito ao saldo |

---

## Variáveis de Ambiente

Os scripts de execução (`start`, `start:dev`, `start:debug` e `start:prod`) carregam primeiro o `.env` da raiz (`../../.env`) e depois o `.env` local de `apps/credits`, de modo que o arquivo local pode sobrescrever valores. `CREDITS_SERVICE_PORT` fica na raiz porque outros serviços também precisam conhecê-la; `RESERVATION_TTL_MINUTES` é exclusiva do Serviço de Créditos. Use o `env.example` da raiz e o `apps/credits/env.example` como referência para criar os arquivos locais.

| Variável | Padrão | Descrição |
|---|---|---|
| `CREDITS_SERVICE_PORT` | `3003` | Porta em que a aplicação HTTP escuta (definida no `.env` da raiz) |
| `RESERVATION_TTL_MINUTES` | `30` | Tempo de vida em minutos para expiração de reservas de crédito (definida no `.env` local de `apps/credits`) |
| `DB_PROVIDER` | `inmemory` | Provedor de persistência (`inmemory` ou `postgres`); previsto para etapa futura |
| `DATABASE_URL` | — | URL de conexão com o PostgreSQL (schema `creditos`); previsto para etapa futura |
| `QUEUE_PROVIDER` | `inmemory` | Provedor de mensageria (`inmemory` ou `rabbitmq`); previsto para etapa futura |
| `RABBITMQ_URL` | — | URL da instância do RabbitMQ; previsto para etapa futura |
| `PAYMENT_PROVIDER` | `inmemory` | Provedor de pagamento (`inmemory` ou `mercadopago`); previsto para etapa futura |
| `MERCADOPAGO_ACCESS_TOKEN` | — | Token de acesso para a API do Mercado Pago; previsto para etapa futura |
| `MERCADOPAGO_WEBHOOK_SECRET` | — | Segredo para validação da assinatura do Webhook (`x-signature`); previsto para etapa futura |

> As variáveis de banco, fila e pagamento ainda não são lidas pelo código atual; o serviço usa implementações em memória.

---

## Como Executar os Testes (na raiz do projeto)

### Executar Testes Unitários
```bash
pnpm --filter credits test
```

### Executar Testes End-to-End (E2E)
```bash
pnpm --filter credits test:e2e
```

### Build da Aplicação
```bash
pnpm --filter credits build
```

### Iniciar Aplicação em Modo de Desenvolvimento
```bash
pnpm --filter credits start:dev
```
