import { loadNotificationsConfig, NotificationsConfig } from './notifications.config.js';

function env(overrides: NodeJS.ProcessEnv = {}): NodeJS.ProcessEnv {
  return { NODE_ENV: 'test', ...overrides };
}

describe('loadNotificationsConfig', () => {
  it('usa os valores padrão', () => {
    const config = loadNotificationsConfig(env());

    expect(config.queueProvider).toBe('memory');
    expect(config.rabbitmqUrl).toBeUndefined();
    expect(config.rabbitmqExchange).toBe('veridit.notifications');
    expect(config.rabbitmqEmailQueue).toBe('notifications.email');
    expect(config.rabbitmqRoutingKey).toBe('email.requested');
    expect(config.mail).toEqual({
      host: 'localhost',
      port: 1025,
      secure: false,
      user: undefined,
      pass: undefined,
      fromEmail: 'no-reply@veridit.local',
      fromName: 'Veridit',
    });
  });

  it('lê as variáveis informadas', () => {
    const config = loadNotificationsConfig(
      env({
        QUEUE_PROVIDER: 'rabbitmq',
        RABBITMQ_URL: 'amqp://localhost:5672',
        RABBITMQ_EMAIL_EXCHANGE: 'exchange',
        RABBITMQ_EMAIL_QUEUE: 'queue',
        RABBITMQ_EMAIL_ROUTING_KEY: 'routing',
        SMTP_HOST: 'smtp.example.com',
        SMTP_PORT: '587',
        SMTP_SECURE: 'true',
        SMTP_USER: 'user',
        SMTP_PASS: 'pass',
        MAIL_FROM_EMAIL: 'no-reply@example.com',
        MAIL_FROM_NAME: 'Example',
      }),
    );

    expect(config).toMatchObject({
      queueProvider: 'rabbitmq',
      rabbitmqUrl: 'amqp://localhost:5672',
      rabbitmqExchange: 'exchange',
      rabbitmqEmailQueue: 'queue',
      rabbitmqRoutingKey: 'routing',
      mail: {
        host: 'smtp.example.com',
        port: 587,
        secure: true,
        user: 'user',
        pass: 'pass',
        fromEmail: 'no-reply@example.com',
        fromName: 'Example',
      },
    });
  });

  it('rejeita QUEUE_PROVIDER inválido', () => {
    expect(() => loadNotificationsConfig(env({ QUEUE_PROVIDER: 'sqs' }))).toThrow(
      'QUEUE_PROVIDER inválido',
    );
  });

  it('rejeita memory em produção', () => {
    expect(() =>
      loadNotificationsConfig(env({ NODE_ENV: 'production', SMTP_USER: 'u', SMTP_PASS: 'p' })),
    ).toThrow('QUEUE_PROVIDER=memory não é permitido em produção');
  });

  it('exige RABBITMQ_URL quando o provedor é rabbitmq', () => {
    expect(() => loadNotificationsConfig(env({ QUEUE_PROVIDER: 'rabbitmq' }))).toThrow(
      'RABBITMQ_URL é obrigatória',
    );
  });

  it('exige SMTP_USER e SMTP_PASS em produção', () => {
    expect(() =>
      loadNotificationsConfig(
        env({
          NODE_ENV: 'production',
          QUEUE_PROVIDER: 'rabbitmq',
          RABBITMQ_URL: 'amqp://localhost',
        }),
      ),
    ).toThrow('SMTP_USER e SMTP_PASS são obrigatórios em produção');
  });

  it('aceita produção com RabbitMQ e credenciais SMTP', () => {
    const config: NotificationsConfig = loadNotificationsConfig(
      env({
        NODE_ENV: 'production',
        QUEUE_PROVIDER: 'rabbitmq',
        RABBITMQ_URL: 'amqp://localhost',
        SMTP_USER: 'user',
        SMTP_PASS: 'pass',
      }),
    );

    expect(config.queueProvider).toBe('rabbitmq');
    expect(config.mail.user).toBe('user');
  });

  it.each(['0', '-1', '70000', 'abc'])('rejeita SMTP_PORT inválida: %s', (port) => {
    expect(() => loadNotificationsConfig(env({ SMTP_PORT: port }))).toThrow('SMTP_PORT inválida');
  });
});
