# Serviço de Notificações — Veridit

Serviço do ecossistema Veridit responsável por consumir a fila de e-mail e entregar as mensagens por SMTP. Ele não conhece as regras de contas, créditos ou captura: recebe na mensagem tudo o que precisa para compor e enviar o e-mail.

O envio é assíncrono para que uma falha de e-mail não atrase nem interrompa captura, compra de créditos ou recuperação de senha (ADR-0012). O serviço é implantado de forma independente (ADR-0005) e não acessa o banco de outro domínio (ADR-0006).

> **Escopo atual:** somente o consumo e o envio. Os serviços produtores (`accounts`, `credits`, `capture`) ainda não publicam nesta fila e o RabbitMQ não é provisionado nesta fase. Ver [PENDING.md](PENDING.md).

---

## Arquitetura

O serviço segue **Ports & Adapters (Arquitetura Hexagonal)**:

```
src/
├── domain/
│   ├── message.ts                    # Tipos Message e EmailMessage
│   ├── message-validation.ts         # Validação do payload da fila
│   └── ports/
│       ├── message-consumer.ts       # Porta de consumo (start/stop/onMessage)
│       ├── email-renderer.ts         # Porta de renderização
│       └── email-sender.ts           # Porta de envio
├── application/
│   └── send-email.service.ts         # Renderiza e envia; propaga erro para ack/nack
├── infra/
│   ├── config/notifications.config.ts
│   ├── consumers/
│   │   ├── mock-message-consumer.ts      # Fila em memória (dev/testes)
│   │   ├── rabbitmq-message-consumer.ts  # RabbitMQ (produção)
│   │   └── message-consumer.lifecycle.ts # Inicia/encerra o consumidor
│   ├── renderers/html-email-renderer.ts
│   ├── mail/nodemailer-email-sender.ts
│   └── controllers/health.controller.ts
├── notifications.module.ts           # Wiring e seleção por QUEUE_PROVIDER
├── app.module.ts
└── main.ts
```

### Fluxo

```text
Produtor (futuro) -> fila -> MessageConsumer.start(handler)
  -> SendEmailService.execute(Message)
  -> EmailRenderer.render(Message) -> EmailMessage
  -> EmailSender.send(EmailMessage)
  -> Nodemailer -> SMTP (MailDev em testes / Brevo em produção)
```

`MessageConsumerLifecycle` implementa `OnApplicationBootstrap` e `OnApplicationShutdown`. Ele inicia o consumidor no boot e o encerra no shutdown, sem acoplar o ciclo de vida do Nest a uma implementação concreta.

---

## Contrato da mensagem

O contrato da fila é genérico:

```ts
type Message = {
  name: string;
  email: string;
  subject: string;
  content: string;
};

type EmailMessage = {
  name: string;
  email: string;
  subject: string;
  html: string;
};
```

- `content` é **HTML confiável** composto pelo produtor interno. O renderer aplica o layout do Veridit e insere o conteúdo **sem escapá-lo**.
- `name`, `email` e `subject` são escapados pelo renderer no layout.
- A mensagem chega como JSON (`Buffer` do `amqplib` ou string) e é validada por `parseMessage`. Payload inválido gera `nack` sem requeue.

---

## Execução

O serviço lê `../../.env` (raiz) e, opcionalmente, `apps/notifications/.env`:

```bash
node ./scripts/create-env.cjs      # cria os .env base na raiz e em apps/accounts
pnpm --filter notifications start:dev
```

O serviço sobe na porta `3004` por padrão e expõe apenas:

| Rota          | Acesso  | Resposta                     |
| ------------- | ------- | ---------------------------- |
| `GET /health` | Público | `200` com `{ status: 'ok' }` |

Com `QUEUE_PROVIDER=memory` (padrão), o `MockMessageConsumer` é registrado. Ele **não** recebe mensagens de fora do processo: serve para desenvolvimento local e para que os testes entreguem mensagens via `deliver`.

---

## Configuração

Ver [`env.example`](env.example). As principais variáveis:

| Variável                     | Padrão                   | Observação                       |
| ---------------------------- | ------------------------ | -------------------------------- |
| `NOTIFICATIONS_SERVICE_PORT` | `3004`                   | Porta do health                  |
| `QUEUE_PROVIDER`             | `memory`                 | `memory` ou `rabbitmq`           |
| `RABBITMQ_URL`               | —                        | Obrigatória com `rabbitmq`       |
| `RABBITMQ_EMAIL_EXCHANGE`    | `veridit.notifications`  | Exchange `topic` durável         |
| `RABBITMQ_EMAIL_QUEUE`       | `notifications.email`    | Fila durável                     |
| `RABBITMQ_EMAIL_ROUTING_KEY` | `email.requested`        | Binding                          |
| `SMTP_HOST`                  | `localhost`              | MailDev local                    |
| `SMTP_PORT`                  | `1025`                   | Brevo: `587`                     |
| `SMTP_SECURE`                | `false`                  | `true` para TLS direto           |
| `SMTP_USER` / `SMTP_PASS`    | vazios                   | Obrigatórias em produção (Brevo) |
| `MAIL_FROM_EMAIL`            | `no-reply@veridit.local` | Remetente                        |
| `MAIL_FROM_NAME`             | `Veridit`                | Nome do remetente                |

Guardas no boot:

- `QUEUE_PROVIDER` inválido falha.
- `QUEUE_PROVIDER=memory` com `NODE_ENV=production` falha (evita descarte silencioso de e-mails).
- `QUEUE_PROVIDER=rabbitmq` sem `RABBITMQ_URL` falha.
- Em produção, `SMTP_USER` e `SMTP_PASS` são obrigatórios.

### RabbitMQ

O consumidor declara a exchange `topic` durável, a fila durável e o binding, configura `prefetch(1)` e consome uma mensagem por vez. Em sucesso faz `ack`; em erro faz `nack(msg, false, false)` (sem requeue infinito). **Não há reconexão automática, DLQ nem retry nesta fase.**

---

## Testes

| Script                                         | O que cobre                                                             |
| ---------------------------------------------- | ----------------------------------------------------------------------- |
| `pnpm --filter notifications test`             | Unitários (renderer, service, consumers, config, validação)             |
| `pnpm --filter notifications test:e2e`         | `GET /health` e pipeline com `CapturingEmailSender`, sem infraestrutura |
| `pnpm --filter notifications test:integration` | Envio real por SMTP para um MailDev em processo                         |

Os testes de integração sobem o `maildev` (devDependency) dentro do próprio Vitest, sem Docker e sem porta web. O envio passa pelo `NodemailerEmailSender` real e o teste lê os e-mails de `storage.getAll()`. Se a porta `1025` estiver ocupada, defina `MAILDEV_SMTP_PORT`.

```bash
pnpm --filter notifications test
pnpm --filter notifications test:e2e
pnpm --filter notifications test:integration
```

> `test` roda apenas `**/*.spec.ts`; `test:e2e` apenas `**/*.e2e-spec.ts`; `test:integration` apenas `**/*.integration-spec.ts`. O teste de integração não roda nos dois primeiros de propósito, pois abre uma porta real.

---

## Limitações conhecidas

Consulte [PENDING.md](PENDING.md) para a lista de integrações pendentes (produtores, RabbitMQ provisionado, DLQ/retry/idempotência, Brevo real e contrato compartilhado).
