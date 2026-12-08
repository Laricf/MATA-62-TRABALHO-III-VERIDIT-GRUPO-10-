export const NOTIFICATIONS_CONFIG = Symbol('NOTIFICATIONS_CONFIG');

export type QueueProvider = 'memory' | 'rabbitmq';

export type MailConfig = {
  host: string;
  port: number;
  secure: boolean;
  user?: string;
  pass?: string;
  fromEmail: string;
  fromName: string;
};

export type NotificationsConfig = {
  queueProvider: QueueProvider;
  rabbitmqUrl?: string;
  rabbitmqExchange: string;
  rabbitmqEmailQueue: string;
  rabbitmqRoutingKey: string;
  mail: MailConfig;
};

const DEFAULT_SMTP_PORT = 1025;
const DEFAULT_FROM_EMAIL = 'no-reply@veridit.local';
const DEFAULT_FROM_NAME = 'Veridit';

export function loadNotificationsConfig(env: NodeJS.ProcessEnv = process.env): NotificationsConfig {
  const nodeEnv = env.NODE_ENV?.trim() || 'development';
  const queueProvider = parseQueueProvider(env.QUEUE_PROVIDER);
  const rabbitmqUrl = optional(env.RABBITMQ_URL);

  if (queueProvider === 'memory' && nodeEnv === 'production') {
    throw new Error(
      'QUEUE_PROVIDER=memory não é permitido em produção: e-mails seriam descartados',
    );
  }

  if (queueProvider === 'rabbitmq' && !rabbitmqUrl) {
    throw new Error('RABBITMQ_URL é obrigatória quando QUEUE_PROVIDER=rabbitmq');
  }

  const smtpUser = optional(env.SMTP_USER);
  const smtpPass = optional(env.SMTP_PASS);

  if (nodeEnv === 'production' && (!smtpUser || !smtpPass)) {
    throw new Error('SMTP_USER e SMTP_PASS são obrigatórios em produção');
  }

  return {
    queueProvider,
    rabbitmqUrl,
    rabbitmqExchange: optional(env.RABBITMQ_EMAIL_EXCHANGE) ?? 'veridit.notifications',
    rabbitmqEmailQueue: optional(env.RABBITMQ_EMAIL_QUEUE) ?? 'notifications.email',
    rabbitmqRoutingKey: optional(env.RABBITMQ_EMAIL_ROUTING_KEY) ?? 'email.requested',
    mail: {
      host: optional(env.SMTP_HOST) ?? 'localhost',
      port: parsePort(env.SMTP_PORT),
      secure: optional(env.SMTP_SECURE) === 'true',
      user: smtpUser,
      pass: smtpPass,
      fromEmail: optional(env.MAIL_FROM_EMAIL) ?? DEFAULT_FROM_EMAIL,
      fromName: optional(env.MAIL_FROM_NAME) ?? DEFAULT_FROM_NAME,
    },
  };
}

function parseQueueProvider(value: string | undefined): QueueProvider {
  const provider = optional(value)?.toLowerCase() ?? 'memory';

  if (provider !== 'memory' && provider !== 'rabbitmq') {
    throw new Error(`QUEUE_PROVIDER inválido: ${value}. Use "memory" ou "rabbitmq"`);
  }

  return provider;
}

function parsePort(value: string | undefined): number {
  if (!optional(value)) return DEFAULT_SMTP_PORT;

  const port = Number(value);
  if (!Number.isInteger(port) || port <= 0 || port > 65535) {
    throw new Error(`SMTP_PORT inválida: ${value}`);
  }

  return port;
}

function optional(value: string | undefined): string | undefined {
  const trimmed = value?.trim();
  return trimmed ? trimmed : undefined;
}
