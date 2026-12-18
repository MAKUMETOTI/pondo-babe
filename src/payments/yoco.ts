import crypto from 'crypto'

import { createHostedAdapter, markPaid, readBody, type TransactionDoc } from './shared'

/**
 * Yoco Checkout API. Card, Apple Pay, Google Pay and Instant EFT on Yoco's hosted page.
 * Env: YOCO_SECRET_KEY, YOCO_WEBHOOK_SECRET (whsec_…)
 * Register the webhook URL https://pondobabe.co.za/api/payments/yoco/notify in Yoco.
 */

const verifyYocoSignature = (headers: Headers, rawBody: string) => {
  const secret = process.env.YOCO_WEBHOOK_SECRET
  const id = headers.get('webhook-id')
  const timestamp = headers.get('webhook-timestamp')
  const signatures = headers.get('webhook-signature')
  if (!secret || !id || !timestamp || !signatures) return false

  // Reject anything older or newer than 3 minutes, as Yoco recommends.
  if (Math.abs(Date.now() / 1000 - Number(timestamp)) > 180) return false

  const key = Buffer.from(secret.split('_')[1] || '', 'base64')
  const expected = crypto.createHmac('sha256', key).update(`${id}.${timestamp}.${rawBody}`).digest('base64')
  const a = Buffer.from(expected)
  return signatures.split(' ').some((entry) => {
    const sig = entry.split(',')[1] || ''
    const b = Buffer.from(sig)
    return b.length === a.length && crypto.timingSafeEqual(a, b)
  })
}

export const yocoAdapter = () =>
  createHostedAdapter({
    name: 'yoco',
    label: 'Yoco (card, Apple Pay, Google Pay)',
    createSession: async ({ amountCents, currency, reference, returnUrl, cancelUrl }) => {
      const key = process.env.YOCO_SECRET_KEY
      if (!key) throw new Error('Yoco is not configured.')

      const res = await fetch('https://payments.yoco.com/api/checkouts', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${key}`,
          'Content-Type': 'application/json',
          'Idempotency-Key': reference,
        },
        body: JSON.stringify({
          amount: amountCents,
          currency,
          successUrl: returnUrl,
          cancelUrl,
          failureUrl: cancelUrl,
          externalId: reference,
          metadata: { reference },
        }),
      })
      const body = await res.json()
      if (!res.ok || !body?.redirectUrl) throw new Error(body?.message || 'Could not start Yoco checkout.')
      return { gatewayRef: body.id, redirectUrl: body.redirectUrl }
    },
    endpoints: [
      {
        path: '/notify',
        method: 'post',
        handler: async (req) => {
          const { raw, fields } = await readBody(req)
          if (!verifyYocoSignature(req.headers, raw)) return new Response('Bad signature', { status: 403 })

          const event = fields as any
          if (event?.type !== 'payment.succeeded') return new Response('Ignored', { status: 200 })

          // Webhooks fire for every payment on the account, so match on our checkout id.
          const checkoutId = event?.payload?.metadata?.checkoutId
          if (!checkoutId) return new Response('No checkout id', { status: 200 })

          const found = await req.payload.find({
            collection: 'transactions',
            depth: 0,
            limit: 1,
            overrideAccess: true,
            req,
            where: { 'yoco.gatewayRef': { equals: checkoutId } },
          })
          const tx = found.docs[0] as TransactionDoc | undefined
          if (!tx) return new Response('Unknown checkout', { status: 200 })

          if (Number(event.payload.amount) !== tx.amount) return new Response('Amount mismatch', { status: 400 })

          await markPaid(req, 'yoco', tx, { gatewayStatus: 'payment.succeeded', raw: event })
          return new Response('OK', { status: 200 })
        },
      },
    ],
  })
