// The bank refuses every call past this number until the next hour. A batch counts as one.
export const bankCallsAnHour = 500;

export type Bank = {
  sendBatch(items: { id: string; amountCents: number }[]): Promise<void>;
};
