import type { PaymentAdapterClient } from '@payloadcms/plugin-ecommerce/types'

export const hostedAdapterClient = (name: string, label: string): PaymentAdapterClient => ({
  name,
  label,
  confirmOrder: true,
  initiatePayment: true,
})
