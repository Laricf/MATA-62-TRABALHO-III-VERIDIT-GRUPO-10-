# Pendências — Serviço de Notificações

Esta fase entrega **somente o consumo e o envio** de e-mails. As integrações abaixo estão fora do escopo atual e são necessárias para o serviço operar de ponta a ponta em produção.

## 1. Produtores reais

Nenhum serviço publica na fila de notificações nesta fase.

- **Créditos** (`apps/credits`): já possui a porta `EmailQueuePublisher` e publica `email.requested`, mas o módulo registra o `InMemoryEmailQueuePublisher`. O formato atual (`EmailRequestMessage`) é `{ type, userId, purchaseId, ... }`, diferente do contrato `Message` (`{ name, email, subject, content }`). É preciso alinhar o payload e trocar para o publisher RabbitMQ.
- **Contas** (`apps/accounts`): o reset de senha envia e-mail diretamente pelo `BrevoPasswordResetNotifier`/`ConsolePasswordResetNotifier`. Deve passar a publicar na fila e delegar o envio a este serviço.
- **Captura** (`apps/capture`): ainda não implementada; deverá publicar os e-mails de conclusão/falha de captura.

Enquanto isso, o `MockMessageConsumer` só entrega mensagens dentro do próprio processo (via `deliver`) e o `RabbitMQConsumer` não tem nada para consumir.

## 2. RabbitMQ provisionado

- Não há exchange, fila ou broker provisionados nesta fase.
- O consumidor declara `exchange` `topic` durável, fila durável e binding no boot, mas depende de um broker real.
- O publisher RabbitMQ do Créditos usa nomes inconsistentes (`veridit.notifications.js`/`email.requested.js`) que precisam ser corrigidos na próxima iteração.
- Falta configurar o broker em `infrastructure/rabbitmq` e no `infrastructure/docker`.

## 3. Resiliência da fila

- **Dead-letter queue (DLQ)**: mensagens que falham no envio são descartadas via `nack(msg, false, false)`. Não há fila de mortos para inspeção/reprocessamento.
- **Retry com backoff**: não há tentativas; a primeira falha descarta a mensagem.
- **Idempotência**: não há `messageId` nem controle de duplicidade. Uma reentrega pode gerar e-mail repetido.
- **Reconexão automática**: o `RabbitMQConsumer` não reconecta se a conexão cair; é preciso reiniciar o serviço.
- **Prefetch/concorrência**: fixo em `1`, sem paralelismo configurável.

## 4. Segurança do conteúdo

- O campo `content` é tratado como **HTML confiável** e inserido sem escape. Os produtores são responsáveis por escapar qualquer dado de usuário antes de compor o HTML. Isso precisa ser reforçado (ou o contrato precisa mudar para dados + template no renderer).

## 5. Provedor de e-mail real

- O adapter é Nodemailer/SMTP genérico; em produção deve apontar para o Brevo (`SMTP_HOST=smtp-relay.brevo.com`, `SMTP_PORT=587`, `SMTP_USER`, `SMTP_PASS`).
- Não há teste real contra o Brevo: a integração atual usa MailDev.
- Não há tratamento de bounce, spam ou limites de envio do provedor.

## 6. Contrato compartilhado

- O contrato `Message`/`EmailMessage` vive em `apps/notifications`. Os produtores precisam do mesmo contrato.
- A próxima iteração deve mover os tipos (e a validação) para `packages/contracts` e consumi-los por `workspace:*` em todos os serviços, evitando divergência como a do `EmailRequestMessage` do Créditos.
