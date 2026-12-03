// The bank's API. It takes at most 500 calls an hour from us; a batch counts as one.
export type Bank = {
  sendBatch(items: { id: string; amountCents: number }[]): Promise<void>;
};
