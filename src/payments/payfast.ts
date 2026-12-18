import crypto from 'crypto'

import {
  createHostedAdapter,
  findTransactionByReference,
  markPaid,
  markStatus,
  readBody,
  toRands,
} from './shared'

/**
 * PayFast (Payfast by Network) hosted checkout.
 * Covers card, Instant EFT, Apple Pay, Google Pay, SnapScan, Zapper and Mobicred on one page.
 *
 * Env: PAYFAST_MERCHANT_ID, PAYFAST_MERCHANT_KEY, PAYFAST_PASSPHRASE, PAYFAST_SANDBOX=true|false
 */

const sandbox = () => process.env.PAYFAST_SANDBOX !== 'false'
const host = () => (sandbox() ? 'https://sandbox.payfast.co.za' : 'https://www.payfast.co.za')

/** PHP urlencode(): spaces as +, uppercase hex, and !'()* encoded too. */
export const phpUrlencode = (v: string) =>
  encodeURIComponent(v)
    .replace(/[!'()*]/g, (c) => '%' + c.charCodeAt(0).toString(16).toUpperCase())
    .replace(/%20/g, '+')

export const payfastSignature = (pairs: [string, string][], passphrase?: string) => {
  let s = pairs
    .filter(([, v]) => v !== '' && v !== undefined && v !== null)
    .map(([k, v]) => `${k}=${phpUrlencode(String(v).trim())}`)
    .join('&')
  if (passphrase) s += `&passphrase=${phpUrlencode(passphrase.trim())}`
  return crypto.createHash('md5').update(s).digest('hex')
}

export const payfastAdapter = () =>
  createHostedAdapter({
    name: 'payfast',
    label: 'PayFast (card, EFT, Apple Pay, Google Pay)',
    createSession: async ({ amountCents, customerEmail, billingAddress, reference, returnUrl, cancelUrl, notifyUrl, itemSummary }) => {
      const merchantId = process.env.PAYFAST_MERCHANT_ID
      const merchantKey = process.env.PAYFAST_MERCHANT_KEY
      if (!merchantId || !merchantKey) throw new Error('PayFast is not configured.')

      // Order matters: PayFast signs the fields in this documented order.
      const pairs: [string, string][] = [
        ['merchant_id', merchantId],
        ['merchant_key', merchantKey],
        ['return_url', returnUrl],
        ['cancel_url', cancelUrl],
        ['notify_url', notifyUrl],
        ['name_first', String(billingAddress?.firstName || '').slice(0, 100)],
        ['name_last', String(billingAddress?.lastName || '').slice(0, 100)],
        ['email_address', customerEmail],
        ['m_payment_id', reference],
        ['amount', toRands(amountCents)],
        ['item_name', `PondoBabe order ${reference}`],
        ['item_description', itemSummary.slice(0, 255)],
      ]
      const fields = Object.fromEntries(pairs.filter(([, v]) => v !== ''))
      fields.signature = payfastSignature(pairs, process.env.PAYFAST_PASSPHRASE)

      return { form: { action: `${host()}/eng/process`, fields } }
    },
    endpoints: [
      {
        path: '/notify',
        method: 'post',
        handler: async (req) => {
          const { raw, fields } = await readBody(req)

          // 1. Signature: every posted field in the order received, except the signature itself.
          const pairs = [...new URLSearchParams(raw)].filter(([k]) => k !== 'signature') as [string, string][]
          const expected = payfastSignature(pairs, process.env.PAYFAST_PASSPHRASE)
          if (expected !== fields.signature) {
            req.payload.logger.warn({ msg: 'PayFast ITN signature mismatch' })
            return new Response('Bad signature', { status: 400 })
          }

          // 2. Ask PayFast to confirm the notification is genuine.
          const paramString = pairs.map(([k, v]) => `${k}=${phpUrlencode(v)}`).join('&')
          const check = await fetch(`${host()}/eng/query/validate`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
            body: paramString,
          })
          if ((await check.text()).trim() !== 'VALID') return new Response('Not valid', { status: 400 })

          // 3. Match our transaction and the amount.
          const tx = await findTransactionByReference(req, 'payfast', fields.m_payment_id)
          if (!tx) return new Response('Unknown reference', { status: 404 })
          if (Math.round(parseFloat(fields.amount_gross) * 100) !== tx.amount) {
            await markStatus(req, 'payfast', tx, 'AMOUNT_MISMATCH', fields)
            return new Response('Amount mismatch', { status: 400 })
          }

          if (fields.payment_status === 'COMPLETE') {
            await markPaid(req, 'payfast', tx, { gatewayRef: fields.pf_payment_id, gatewayStatus: 'COMPLETE', raw: fields })
          } else {
            await markStatus(req, 'payfast', tx, fields.payment_status || 'UNKNOWN', fields)
          }
          return new Response('OK', { status: 200 })
        },
      },
    ],
  })
