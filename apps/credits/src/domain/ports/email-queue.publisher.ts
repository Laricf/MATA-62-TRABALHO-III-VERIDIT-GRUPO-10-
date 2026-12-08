export interface EmailRequestMessage {
  id: string;
  type: 'PURCHASE_CONFIRMED';
  userId: string;
  purchaseId: string;
  packageName: string;
  creditAmount: number;
  createdAt: string;
}

export abstract class EmailQueuePublisher {
  abstract publish(message: EmailRequestMessage): Promise<void>;
}
