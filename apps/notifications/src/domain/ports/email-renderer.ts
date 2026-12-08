import { EmailMessage, Message } from '../message.js';

export abstract class EmailRenderer {
  abstract render(message: Message): EmailMessage;
}
