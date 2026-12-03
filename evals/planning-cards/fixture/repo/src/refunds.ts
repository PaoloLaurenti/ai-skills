import type { Store } from './store.ts';

export type Refund = {
  id: string;
  orderId: string;
  amountCents: number;
  status: 'approved' | 'settled';
};

// A support agent approves a refund; it waits for the nightly settlement run.
export async function approveRefund(store: Store, orderId: string, amountCents: number): Promise<Refund> {
  const refund: Refund = { id: store.newId(), orderId, amountCents, status: 'approved' };
  await store.saveRefund(refund);
  return refund;
}
