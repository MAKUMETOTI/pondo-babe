'use client'

import { Button } from '@/components/ui/button'
import { WhatsAppOrderButton } from '@/components/WhatsAppOrder'
import { usePayments } from '@payloadcms/plugin-ecommerce/client/react'
import React, { useState } from 'react'
import { toast } from 'sonner'

type Props = {
  disabled: boolean
  additionalData: Record<string, unknown>
  setProcessingPayment: (v: boolean) => void
}

/** Sends the shopper to the chosen gateway's hosted page (redirect or auto-posted form). */
const goToGateway = (data: Record<string, any>) => {
  if (data?.redirectUrl) {
    window.location.assign(data.redirectUrl)
    return true
  }
  if (data?.form?.action) {
    const form = document.createElement('form')
    form.method = 'POST'
    form.action = data.form.action
    for (const [name, value] of Object.entries<string>(data.form.fields || {})) {
      const input = document.createElement('input')
      input.type = 'hidden'
      input.name = name
      input.value = value
      form.appendChild(input)
    }
    document.body.appendChild(form)
    form.submit()
    return true
  }
  return false
}

export const PaymentMethods: React.FC<Props> = ({ disabled, additionalData, setProcessingPayment }) => {
  const { initiatePayment, paymentMethods } = usePayments()
  const [method, setMethod] = useState<string>(paymentMethods[0]?.name || 'payfast')
  const [busy, setBusy] = useState(false)

  const pay = async () => {
    setBusy(true)
    try {
      const data = (await initiatePayment(method, { additionalData })) as Record<string, any>
      setProcessingPayment(true)
      if (!goToGateway(data)) throw new Error('No payment page returned')
    } catch (err) {
      let message = 'We could not start that payment. Please try another method or order on WhatsApp.'
      try {
        const parsed = JSON.parse((err as Error).message)
        if (parsed?.cause?.code === 'OutOfStock') message = 'One or more items in your cart are out of stock.'
      } catch {}
      toast.error(message)
      setBusy(false)
      setProcessingPayment(false)
    }
  }

  return (
    <section aria-labelledby="pay-heading" className="flex flex-col gap-4">
      <h2 id="pay-heading" className="font-medium text-3xl">
        Payment
      </h2>
      <fieldset className="grid gap-3" disabled={disabled || busy}>
        <legend className="sr-only">Choose how to pay</legend>
        {paymentMethods.map((m) => (
          <label
            key={m.name}
            className="flex items-center gap-3 rounded-lg border p-4 cursor-pointer has-[:checked]:border-primary has-[:checked]:bg-primary/5 min-h-11"
          >
            <input
              type="radio"
              name="payment-method"
              value={m.name}
              checked={method === m.name}
              onChange={() => setMethod(m.name)}
              className="h-5 w-5 accent-[var(--pb-rose)]"
            />
            <span>{m.label}</span>
          </label>
        ))}
      </fieldset>
      <Button className="self-start" disabled={disabled || busy} onClick={pay} size="lg">
        {busy ? 'Taking you to secure payment…' : 'Pay securely'}
      </Button>
      <p className="text-sm text-muted-foreground">
        Prefer to chat? Send your order to us on WhatsApp and we will help you pay by EFT.
      </p>
      <WhatsAppOrderButton variant="outline" />
    </section>
  )
}
