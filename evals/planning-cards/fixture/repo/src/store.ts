import type { Refund } from './refunds.ts';

export type Store = {
  newId(): string;
  saveRefund(refund: Refund): Promise<void>;
  salesOf(day: string): Promise<{ id: string; amountCents: number }[]>;
  approvedRefunds(): Promise<Refund[]>;
  markSettled(ids: string[]): Promise<void>;
};
