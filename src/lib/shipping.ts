/**
 * Flat delivery to any Paxi point (PEP and Tekkie Town stores), in cents.
 * Change it here and every checkout total, payment and schema price follows.
 */
export const PAXI_DELIVERY_CENTS = Number(process.env.NEXT_PUBLIC_PAXI_DELIVERY_CENTS ?? 10000)

export const orderTotalCents = (subtotalCents: number) =>
  subtotalCents > 0 ? subtotalCents + PAXI_DELIVERY_CENTS : 0
