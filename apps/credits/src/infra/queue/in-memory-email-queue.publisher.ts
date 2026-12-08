import { EmailQueuePublisher, EmailRequestMessage } from '../../domain/ports/email-queue.publisher.js';

export class InMemoryEmailQueuePublisher extends EmailQueuePublisher {
  readonly messages: EmailRequestMessage[] = [];

  async publish(message: EmailRequestMessage): Promise<void> {
    this.messages.push(message);
  }

  clear(): void {
    this.messages.length = 0;
  }
}
