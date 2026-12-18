'use client'

import { LoadingSpinner } from '@/components/LoadingSpinner'
import { WhatsAppOrderButton } from '@/components/WhatsAppOrder'
import { useCart, usePayments } from '@payloadcms/plugin-ecommerce/client/react'
import { useRouter, useSearchParams } from 'next/navigation'
import { useEffect, useRef, useState } from 'react'

const MAX_ATTEMPTS = 12
const RETRY_MS = 3000

/**
 * Shoppers land here after paying on PayFast, Yoco, Ozow or PayPal.
 * The gateway's server notification can arrive a few seconds after the shopper does,
 * so we retry confirmation for about 30 seconds before asking them to contact us.
 */
export const ConfirmOrder: React.FC = () => {
  const { confirmOrder } = usePayments()
  const { cart } = useCart()
  const searchParams = useSearchParams()
  const router = useRouter()
  const started = useRef(false)
  const [gaveUp, setGaveUp] = useState(false)

  const method = searchParams.get('method')
  const ref = searchParams.get('ref')
  const email = searchParams.get('email')

  useEffect(() => {
    if (!cart?.items?.length || started.current) return
    if (!method || !ref) {
      router.push('/')
      return
    }
    started.current = true

    const attempt = async (n: number): Promise<void> => {
      try {
        const result = (await confirmOrder(method, {
          additionalData: { ref, ...(email ? { customerEmail: email } : {}) },
        })) as Record<string, any>
        if (result?.orderID) {
          const q = new URLSearchParams()
          if (email) q.set('email', email)
          if (result.accessToken) q.set('accessToken', result.accessToken)
          router.push(`/orders/${result.orderID}${q.toString() ? `?${q}` : ''}`)
          return
        }
        throw new Error('No order yet')
      } catch {
        if (n + 1 >= MAX_ATTEMPTS) {
          setGaveUp(true)
          return
        }
        await new Promise((r) => setTimeout(r, RETRY_MS))
        return attempt(n + 1)
      }
    }
    void attempt(0)
  }, [cart, confirmOrder, email, method, ref, router])

  if (gaveUp) {
    return (
      <div className="prose dark:prose-invert text-center mx-auto flex flex-col items-center gap-4">
        <h1 className="text-2xl">We are still waiting for your payment confirmation</h1>
        <p>
          If money left your account, don&apos;t pay again. Send us your reference <strong>{ref}</strong> on
          WhatsApp and we will sort it out quickly.
        </p>
        <WhatsAppOrderButton />
      </div>
    )
  }

  return (
    <div className="text-center w-full flex flex-col items-center justify-start gap-4">
      <h1 className="text-2xl">Confirming your order</h1>
      <p className="text-muted-foreground">This usually takes a few seconds.</p>
      <LoadingSpinner className="w-12 h-6" />
    </div>
  )
}
