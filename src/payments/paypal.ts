import { createHostedAdapter, markPaid } from './shared'

/**
 * PayPal Orders v2. PayPal does not process rand, so the order total is converted to USD
 * at PAYPAL_ZAR_PER_USD (set this from your bank rate and review it monthly).
 * Env: PAYPAL_CLIENT_ID, PAYPAL_CLIENT_SECRET, PAYPAL_SANDBOX=true|false, PAYPAL_ZAR_PER_USD
 */

const api = () => (process.env.PAYPAL_SANDBOX === 'false' ? 'https://api-m.paypal.com' : 'https://api-m.sandbox.paypal.com')

const token = async () => {
  const id = process.env.PAYPAL_CLIENT_ID
  const secret = process.env.PAYPAL_CLIENT_SECRET
  if (!id || !secret) throw new Error('PayPal is not configured.')
  const res = await fetch(`${api()}/v1/oauth2/token`, {
    method: 'POST',
    headers: {
      Authorization: `Basic ${Buffer.from(`${id}:${secret}`).toString('base64')}`,
      'Content-Type': 'application/x-www-form-urlencoded',
    },
    body: 'grant_type=client_credentials',
  })
  const body = await res.json()
  if (!res.ok) throw new Error('PayPal authentication failed.')
  return body.access_token as string
}

export const zarCentsToUsd = (cents: number) => {
  const rate = Number(process.env.PAYPAL_ZAR_PER_USD || 18.5)
  return (Math.ceil((cents / 100 / rate) * 100) / 100).toFixed(2)
}

export const paypalAdapter = () =>
  createHostedAdapter({
    name: 'paypal',
    label: 'PayPal',
    extraFields: [{ name: 'usdAmount', type: 'text', label: 'Charged in USD' }],
    createSession: async ({ amountCents, reference, returnUrl, cancelUrl }) => {
      const access = await token()
      const res = await fetch(`${api()}/v2/checkout/orders`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${access}`, 'Content-Type': 'application/json', 'PayPal-Request-Id': reference },
        body: JSON.stringify({
          intent: 'CAPTURE',
          purchase_units: [
            {
              reference_id: reference,
              custom_id: reference,
              description: `PondoBabe order ${reference}`,
              amount: { currency_code: 'USD', value: zarCentsToUsd(amountCents) },
            },
          ],
          payment_source: {
            paypal: {
              experience_context: {
                brand_name: 'PondoBabe',
                shipping_preference: 'NO_SHIPPING',
                user_action: 'PAY_NOW',
                return_url: returnUrl,
                cancel_url: cancelUrl,
              },
            },
          },
        }),
      })
      const body = await res.json()
      const link = body?.links?.find((l: any) => l.rel === 'payer-action' || l.rel === 'approve')?.href
      if (!res.ok || !link) throw new Error('Could not start PayPal checkout.')
      return { gatewayRef: body.id, redirectUrl: link }
    },
    // PayPal returns the shopper with ?token=<order id>; we capture server-side here.
    settle: async ({ transaction, req }) => {
      const orderId = transaction.paypal?.gatewayRef
      if (!orderId) return false
      const access = await token()
      const res = await fetch(`${api()}/v2/checkout/orders/${orderId}/capture`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${access}`, 'Content-Type': 'application/json', 'PayPal-Request-Id': `cap-${orderId}` },
      })
      const body = await res.json()
      const done = body?.status === 'COMPLETED' || body?.details?.[0]?.issue === 'ORDER_ALREADY_CAPTURED'
      const unit = body?.purchase_units?.[0]
      if (done && unit && unit.reference_id && unit.reference_id !== transaction.paypal?.reference) return false
      if (done) {
        await markPaid(req, 'paypal', transaction, {
          gatewayStatus: 'COMPLETED',
          raw: { id: body.id, status: body.status, capture: unit?.payments?.captures?.[0]?.id },
        })
      }
      return done
    },
  })
