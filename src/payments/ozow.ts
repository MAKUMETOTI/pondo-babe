import crypto from 'crypto'

import { createHostedAdapter, findTransactionByReference, markPaid, markStatus, readBody, toRands } from './shared'

/**
 * Ozow instant EFT. Shoppers pay straight from their bank app (Capitec, FNB, Absa, Standard Bank, Nedbank…).
 * Env: OZOW_SITE_CODE, OZOW_PRIVATE_KEY, OZOW_TEST=true|false
 */

const sha512 = (s: string) => crypto.createHash('sha512').update(s.toLowerCase()).digest('hex')
const trimZeros = (s: string) => s.replace(/^0+/, '')

export const ozowAdapter = () =>
  createHostedAdapter({
    name: 'ozow',
    label: 'Ozow instant EFT',
    createSession: async ({ amountCents, reference, returnUrl, cancelUrl, notifyUrl }) => {
      const siteCode = process.env.OZOW_SITE_CODE
      const privateKey = process.env.OZOW_PRIVATE_KEY
      if (!siteCode || !privateKey) throw new Error('Ozow is not configured.')

      const isTest = process.env.OZOW_TEST === 'false' ? 'false' : 'true'
      // HashCheck order is fixed by Ozow.
      const ordered: [string, string][] = [
        ['SiteCode', siteCode],
        ['CountryCode', 'ZA'],
        ['CurrencyCode', 'ZAR'],
        ['Amount', toRands(amountCents)],
        ['TransactionReference', reference],
        ['BankReference', reference.slice(0, 20)],
        ['CancelUrl', cancelUrl],
        ['ErrorUrl', cancelUrl],
        ['SuccessUrl', returnUrl],
        ['NotifyUrl', notifyUrl],
        ['IsTest', isTest],
      ]
      const fields = Object.fromEntries(ordered)
      fields.HashCheck = sha512(ordered.map(([, v]) => v).join('') + privateKey)
      return { form: { action: 'https://pay.ozow.com/', fields } }
    },
    endpoints: [
      {
        path: '/notify',
        method: 'post',
        handler: async (req) => {
          const { fields: f } = await readBody(req)
          const privateKey = process.env.OZOW_PRIVATE_KEY || ''
          const order = ['SiteCode', 'TransactionId', 'TransactionReference', 'Amount', 'Status', 'Optional1', 'Optional2', 'Optional3', 'Optional4', 'Optional5', 'CurrencyCode', 'IsTest', 'StatusMessage']
          const expected = sha512(order.map((k) => f[k] ?? '').join('') + privateKey)
          if (trimZeros(expected) !== trimZeros(String(f.Hash || '').toLowerCase()))
            return new Response('Bad hash', { status: 400 })

          if (f.SiteCode !== process.env.OZOW_SITE_CODE) return new Response('Wrong site', { status: 400 })
          if (process.env.OZOW_TEST === 'false' && String(f.IsTest).toLowerCase() === 'true')
            return new Response('Test payment on live store', { status: 400 })

          const tx = await findTransactionByReference(req, 'ozow', f.TransactionReference)
          if (!tx) return new Response('Unknown reference', { status: 404 })
          if (Math.round(parseFloat(f.Amount) * 100) !== tx.amount) return new Response('Amount mismatch', { status: 400 })

          // Ozow may notify more than once; markPaid is idempotent.
          if (f.Status === 'Complete') await markPaid(req, 'ozow', tx, { gatewayRef: f.TransactionId, gatewayStatus: 'Complete', raw: f })
          else await markStatus(req, 'ozow', tx, f.Status || 'Unknown', f)
          return new Response('OK', { status: 200 })
        },
      },
    ],
  })
