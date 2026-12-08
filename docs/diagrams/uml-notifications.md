# Diagrama UML — Serviço de Notificações (ADR-0012)

```mermaid
classDiagram
    direction TB

    class AppModule {
        +imports: NotificationsModule
        +controllers: HealthController
    }

    class NotificationsModule {
        -notificationsConfig: NotificationsConfig
        -messageConsumerProvider
    }

    class HealthController {
        +check() status
    }

    class MessageConsumerLifecycle {
        -consumer: MessageConsumer
        -sendEmailService: SendEmailService
        +onApplicationBootstrap() void
        +onApplicationShutdown() void
    }

    class SendEmailService {
        -renderer: EmailRenderer
        -sender: EmailSender
        +execute(message) void
    }

    class Message {
        <<type>>
        +name: string
        +email: string
        +subject: string
        +content: string
    }

    class EmailMessage {
        <<type>>
        +name: string
        +email: string
        +subject: string
        +html: string
    }

    class MessageHandler {
        <<type>>
        +message: Message
    }

    class MessageConsumer {
        <<abstract>>
        #handler: MessageHandler
        +start(handler) void
        +stop() void
        #onMessage(message) void
    }

    class EmailRenderer {
        <<abstract>>
        +render(message) EmailMessage
    }

    class EmailSender {
        <<abstract>>
        +send(message) void
    }

    class MockMessageConsumer {
        +start(handler) void
        +stop() void
        +deliver(message) void
    }

    class RabbitMQConsumer {
        -connection: ChannelModel
        -channel: Channel
        +start(handler) void
        +stop() void
        -handleDelivery(message) void
    }

    class HtmlEmailRenderer {
        +render(message) EmailMessage
        -buildHtml(message) string
    }

    class NodemailerEmailSender {
        -transporter: Transporter
        -mail: MailConfig
        +send(message) void
    }

    class NotificationsConfig {
        <<type>>
        +queueProvider: QueueProvider
        +rabbitmqUrl?: string
        +rabbitmqExchange: string
        +rabbitmqEmailQueue: string
        +rabbitmqRoutingKey: string
        +mail: MailConfig
    }

    class MailConfig {
        <<type>>
        +host: string
        +port: number
        +secure: boolean
        +user?: string
        +pass?: string
        +fromEmail: string
        +fromName: string
    }

    class QueueProvider {
        <<type>>
        memory
        rabbitmq
    }

    class InvalidMessageError {
        <<exception>>
    }

    class parseMessage {
        <<function>>
        +parseMessage(raw) Message
    }

    AppModule --> NotificationsModule
    AppModule --> HealthController

    NotificationsModule --> SendEmailService
    NotificationsModule --> MessageConsumerLifecycle
    NotificationsModule --> MessageConsumer : seleciona por QUEUE_PROVIDER
    NotificationsModule --> EmailRenderer
    NotificationsModule --> EmailSender
    NotificationsModule --> NotificationsConfig

    MessageConsumerLifecycle --> MessageConsumer : inicia e encerra
    MessageConsumerLifecycle --> SendEmailService : handler

    SendEmailService --> EmailRenderer
    SendEmailService --> EmailSender
    EmailRenderer ..> EmailMessage : devolve
    EmailSender ..> EmailMessage : envia

    MessageConsumer ..> Message : consome
    EmailRenderer ..> Message : recebe
    MessageHandler ..> Message

    MockMessageConsumer --|> MessageConsumer : implementa
    RabbitMQConsumer --|> MessageConsumer : implementa
    HtmlEmailRenderer --|> EmailRenderer : implementa
    NodemailerEmailSender --|> EmailSender : implementa

    RabbitMQConsumer ..> parseMessage : valida payload
    RabbitMQConsumer ..> InvalidMessageError : lança
    parseMessage ..> Message : devolve

    NotificationsConfig --> MailConfig
    NotificationsConfig --> QueueProvider
```

## Observações

1. O `MessageConsumerLifecycle` implementa `OnApplicationBootstrap` e `OnApplicationShutdown`. Ele inicia o consumidor no boot (`consumer.start(handler)`) e o encerra no shutdown (`consumer.stop()`), sem acoplar o ciclo de vida do Nest a uma implementação concreta.
2. O `NotificationsModule` escolhe o consumidor por `QUEUE_PROVIDER`: `MockMessageConsumer` para `memory` e `RabbitMQConsumer` para `rabbitmq`. As portas são injetadas pelo próprio tipo abstrato.
3. O `SendEmailService` renderiza antes de enviar. Se o `EmailSender` falhar, o erro sobe para o consumidor, que decide `ack`/`nack`.
4. O `RabbitMQConsumer` valida o JSON com `parseMessage`, faz `ack` no sucesso e `nack(msg, false, false)` no erro, sem requeue infinito.
5. O `MockMessageConsumer` expõe `deliver` apenas para desenvolvimento e testes; ele não é parte do contrato `MessageConsumer`.
6. `content` é HTML confiável: o `HtmlEmailRenderer` insere o conteúdo sem escape e escapa apenas `name`, `email` e `subject` no layout.
7. Ainda não há produtores publicando na fila, DLQ, retry, idempotência nem reconexão automática. Ver `apps/notifications/PENDING.md`.
