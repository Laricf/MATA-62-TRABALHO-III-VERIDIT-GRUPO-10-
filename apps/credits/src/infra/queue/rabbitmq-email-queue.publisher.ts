import { connect, ChannelModel, Channel } from 'amqplib';
import { EmailQueuePublisher, EmailRequestMessage } from '../../domain/ports/email-queue.publisher.js';

const EXCHANGE = 'veridit.notifications.js';
const ROUTING_KEY = 'email.requested.js';

export class RabbitMqEmailQueuePublisher extends EmailQueuePublisher {
  private model: ChannelModel | null = null;
  private channel: Channel | null = null;

  constructor(private readonly url: string) {
    super();
  }

  async publish(message: EmailRequestMessage): Promise<void> {
    const ch = await this.getChannel();
    ch.publish(
      EXCHANGE,
      ROUTING_KEY,
      Buffer.from(JSON.stringify(message)),
      { persistent: true, contentType: 'application/json' },
    );
  }

  async close(): Promise<void> {
    await this.channel?.close();
    await this.model?.close();
  }

  private async getChannel(): Promise<Channel> {
    if (this.channel) return this.channel;
    this.model = await connect(this.url);
    this.channel = await this.model.createChannel();
    await this.channel.assertExchange(EXCHANGE, 'topic', { durable: true });
    return this.channel;
  }
}
