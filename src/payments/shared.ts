import type { PaymentAdapter } from '@payloadcms/plugin-ecommerce/types'
import type { Endpoint, Field, GroupField, PayloadRequest } from 'payload'

import { orderTotalCents } from '@/lib/shipping'
import { getServerSideURL } from '@/utilities/getURL'

/**
 * Shared plumbing for South African hosted-payment gateways (PayFast, Yoco, Ozow, PayPal).
 *
 * Flow:
 * 1. initiatePayment creates a pending transaction with our own reference, then asks the gateway
 *    for a hosted payment page and returns either a redirect URL or a form to auto-post.
 * 2. The shopper pays on the gateway's page (card, Apple Pay, Google Pay, instant EFT…).
 * 3. The gateway calls our webhook, which verifies the call and marks the transaction `paid`.
 *    Gateways that settle on request (PayPal) do this inside `settle` instead.
 * 4. The shopper lands on /checkout/confirm-order, which calls confirmOrder. That only finalises
 *    the order once the transaction is marked paid, so a tampered return URL cannot create an order.
 */

export type HostedSession = {
  /** Gateway's own id for this payment, used to match webhooks. */
  gatewayRef?: string
  /** Either send the shopper to this URL… */
  redirectUrl?: string
  /** …or auto-post this form to the gateway. */
  form?: { action: string; fields: Record<string, string> }
}

export type SessionArgs = {
  amountCents: number
  currency: string
  customerEmail: string
  billingAddress?: Record<string, any>
  reference: string
  /** Absolute URLs back to the store, already carrying `method` and `ref` query params. */
  returnUrl: string
  cancelUrl: string
  notifyUrl: string
  itemSummary: string
  req: PayloadRequest
}

export type TransactionDoc = {
  id: number | string
  amount?: number | null
  currency?: string | null
  cart?: unknown
  customer?: unknown
  customerEmail?: string | null
  items?: any[] | null
  status?: string | null
} & Record<string, any>

type HostedAdapterConfig = {
  name: string
  label: string
  createSession: (args: SessionArgs) => Promise<HostedSession>
  /** Optional server-side settlement at confirm time, e.g. PayPal capture. Return true when paid. */
  settle?: (args: { transaction: TransactionDoc; data: Record<string, any>; req: PayloadRequest }) => Promise<boolean>
  endpoints?: Endpoint[]
  extraFields?: Field[]
}

export const relID = (v: unknown) =>
  v && typeof v === 'object' && 'id' in (v as any) ? (v as any).id : v

export const newReference = () =>
  `PB-${Date.now().toString(36).toUpperCase()}-${Math.random().toString(36).slice(2, 6).toUpperCase()}`

export const toRands = (cents: number) => (cents / 100).toFixed(2)

export const findTransactionByReference = async (
  req: PayloadRequest,
  method: string,
  reference: string,
): Promise<TransactionDoc | null> => {
  if (!reference) return null
  const res = await req.payload.find({
    collection: 'transactions',
    depth: 0,
    limit: 2,
    overrideAccess: true,
    pagination: false,
    req,
    where: { [`${method}.reference`]: { equals: reference } },
  })
  return res.docs.length === 1 ? (res.docs[0] as TransactionDoc) : null
}

/** Marks a transaction as paid by the gateway. Safe to call more than once. */
export const markPaid = async (
  req: PayloadRequest,
  method: string,
  transaction: TransactionDoc,
  details: { gatewayRef?: string; gatewayStatus: string; raw?: unknown },
) => {
  await req.payload.update({
    collection: 'transactions',
    id: transaction.id,
    overrideAccess: true,
    req,
    data: {
      [method]: {
        ...(transaction[method] || {}),
        paid: true,
        paidAt: new Date().toISOString(),
        gatewayStatus: details.gatewayStatus,
        ...(details.gatewayRef ? { gatewayRef: details.gatewayRef } : {}),
        ...(details.raw ? { notification: details.raw } : {}),
      },
    } as any,
  })
}

export const markStatus = async (
  req: PayloadRequest,
  method: string,
  transaction: TransactionDoc,
  gatewayStatus: string,
  raw?: unknown,
) => {
  await req.payload.update({
    collection: 'transactions',
    id: transaction.id,
    overrideAccess: true,
    req,
    data: {
      [method]: { ...(transaction[method] || {}), gatewayStatus, ...(raw ? { notification: raw } : {}) },
    } as any,
  })
}

export const createHostedAdapter = (config: HostedAdapterConfig): PaymentAdapter => {
  const { name, label } = config

  const group: GroupField = {
    name,
    type: 'group',
    label,
    admin: { condition: (data) => data?.paymentMethod === name },
    fields: [
      { name: 'reference', type: 'text', index: true, label: 'Store reference' },
      { name: 'gatewayRef', type: 'text', index: true, label: `${label} reference` },
      { name: 'paid', type: 'checkbox', defaultValue: false, label: 'Verified as paid' },
      { name: 'paidAt', type: 'date' },
      { name: 'gatewayStatus', type: 'text' },
      { name: 'shippingAddress', type: 'json' },
      { name: 'notification', type: 'json', label: 'Last gateway notification' },
      ...(config.extraFields || []),
    ],
  }

  const initiatePayment: PaymentAdapter['initiatePayment'] = async ({ data, req, transactionsSlug }) => {
    const { cart, currency, customerEmail, billingAddress, shippingAddress } = data

    if (!cart?.items?.length) throw new Error('Cart is empty or not provided.')
    if (!customerEmail || typeof customerEmail !== 'string')
      throw new Error('A valid customer email is required to make a purchase.')
    if (!currency) throw new Error('Currency is required.')

    const subtotal = cart.subtotal
    if (typeof subtotal !== 'number' || subtotal <= 0) throw new Error('A valid amount is required.')
    const amountCents = orderTotalCents(subtotal)

    const items = cart.items.map((item: any) => {
      const { product, variant, ...rest } = item
      return {
        ...rest,
        product: relID(product),
        quantity: item.quantity,
        ...(variant ? { variant: relID(variant) } : {}),
      }
    })

    const itemSummary = cart.items
      .map((i: any) => `${i.quantity} x ${typeof i.product === 'object' ? i.product?.title : 'Item'}`)
      .join(', ')
      .slice(0, 250)

    const reference = newReference()
    const base = getServerSideURL()
    const q = `method=${encodeURIComponent(name)}&ref=${encodeURIComponent(reference)}&email=${encodeURIComponent(customerEmail)}`

    const transaction = await req.payload.create({
      collection: transactionsSlug as 'transactions',
      req,
      data: {
        ...(req.user ? { customer: req.user.id } : { customerEmail }),
        amount: amountCents,
        billingAddress,
        cart: cart.id,
        currency: currency.toUpperCase(),
        items,
        paymentMethod: name,
        status: 'pending',
        [name]: { reference, paid: false, shippingAddress: shippingAddress || billingAddress },
      } as any,
    })

    const session = await config.createSession({
      amountCents,
      currency: currency.toUpperCase(),
      customerEmail,
      billingAddress: billingAddress as any,
      reference,
      returnUrl: `${base}/checkout/confirm-order?${q}`,
      cancelUrl: `${base}/checkout?cancelled=${encodeURIComponent(name)}`,
      notifyUrl: `${base}/api/payments/${name}/notify`,
      itemSummary,
      req,
    })

    if (session.gatewayRef) {
      await req.payload.update({
        collection: transactionsSlug as 'transactions',
        id: transaction.id,
        req,
        overrideAccess: true,
        data: { [name]: { reference, paid: false, gatewayRef: session.gatewayRef, shippingAddress: shippingAddress || billingAddress } } as any,
      })
    }

    return {
      message: `${label} payment initiated`,
      reference,
      redirectUrl: session.redirectUrl || '',
      form: session.form || null,
    }
  }

  const confirmOrder: PaymentAdapter['confirmOrder'] = async ({ data, finalizeOrder, req }) => {
    const reference = typeof data.ref === 'string' ? data.ref : ''
    const transaction = await findTransactionByReference(req, name, reference)
    if (!transaction) throw new Error('Payment reference not found.')

    if (String(relID(transaction.cart)) !== String(data.cartID))
      throw new Error('This payment does not belong to this cart.')

    if (!req.user) {
      const email = (transaction.customerEmail || '').trim().toLowerCase()
      if (!email || email !== String(data.customerEmail || '').trim().toLowerCase())
        throw new Error('Customer email does not match this payment.')
    }

    let paid = Boolean(transaction[name]?.paid)
    if (!paid && config.settle) paid = await config.settle({ transaction, data, req })
    if (!paid) throw new Error('PAYMENT_NOT_CONFIRMED_YET')

    const order = await finalizeOrder({
      orderData: {
        amount: transaction.amount,
        currency: transaction.currency,
        ...(req.user ? { customer: req.user.id } : { customerEmail: transaction.customerEmail }),
        items: transaction.items,
        shippingAddress: transaction[name]?.shippingAddress,
        status: 'processing',
      },
      transactionID: transaction.id as number,
    })

    return {
      message: 'Order confirmed',
      orderID: (order as any).id as number,
      transactionID: transaction.id as number,
      ...(typeof (order as any).accessToken === 'string' ? { accessToken: (order as any).accessToken } : {}),
    }
  }

  return {
    name,
    label,
    group,
    initiatePayment,
    confirmOrder,
    endpoints: config.endpoints || [],
  }
}

/** Reads a form-encoded or JSON body as raw text plus parsed fields. */
export const readBody = async (req: PayloadRequest) => {
  const raw = req.text ? await req.text() : ''
  const type = req.headers.get('content-type') || ''
  let fields: Record<string, string> = {}
  if (type.includes('application/json')) {
    try {
      fields = JSON.parse(raw)
    } catch {
      fields = {}
    }
  } else {
    fields = Object.fromEntries(new URLSearchParams(raw))
  }
  return { raw, fields }
}
