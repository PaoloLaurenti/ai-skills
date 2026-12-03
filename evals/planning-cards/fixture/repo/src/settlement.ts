import type { Bank } from './bank.ts';
import type { Store } from './store.ts';

// Runs once a night at 02:00. Sales and approved refunds of the day go to the bank in
// one batch, and both come back settled together.
export async function settleNightly(store: Store, bank: Bank, day: string): Promise<void> {
  const sales = await store.salesOf(day);
  const refunds = await store.approvedRefunds();
  await bank.sendBatch([...sales, ...refunds]);
  await store.markSettled(refunds.map((refund) => refund.id));
}
