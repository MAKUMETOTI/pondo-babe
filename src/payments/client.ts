import { hostedAdapterClient } from './shared-client'

/** Client-side list of payment methods; names must match src/payments/index.ts. */
export const clientPaymentMethods = [
  hostedAdapterClient('payfast', 'PayFast: card, Instant EFT, Apple Pay, Google Pay'),
  hostedAdapterClient('yoco', 'Yoco: card, Apple Pay, Google Pay'),
  hostedAdapterClient('ozow', 'Ozow: instant EFT from your bank app'),
  hostedAdapterClient('paypal', 'PayPal (charged in USD)'),
]
