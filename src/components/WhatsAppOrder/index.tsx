'use client'

import { Button } from '@/components/ui/button'
import { siteConfig } from '@/lib/site'
import { useCart } from '@payloadcms/plugin-ecommerce/client/react'
import React from 'react'

/**
 * Opens WhatsApp with the cart written out as an order message.
 * The number lives in src/lib/site.ts (NEXT_PUBLIC_WHATSAPP_NUMBER).
 */
export const WhatsAppOrderButton: React.FC<{
  variant?: 'default' | 'outline'
  product?: { title: string; option?: string }
  className?: string
}> = ({ variant = 'default', product, className }) => {
  const { cart } = useCart()

  const lines = product
    ? [`1 x ${product.title}${product.option ? ` (${product.option})` : ''}`]
    : (cart?.items || []).map((item: any) => {
        const title = typeof item.product === 'object' ? item.product?.title : 'Ponytail'
        const options =
          item.variant && typeof item.variant === 'object'
            ? item.variant.options?.map((o: any) => (typeof o === 'object' ? o.label : '')).join(', ')
            : ''
        return `${item.quantity} x ${title}${options ? ` (${options})` : ''}`
      })

  const text = lines.length
    ? `Hi PondoBabe, I would like to order:\n${lines.join('\n')}\nDelivery to my nearest Paxi point, please.`
    : 'Hi PondoBabe, I would like to place an order.'

  const href = `https://wa.me/${siteConfig.whatsapp}?text=${encodeURIComponent(text)}`

  return (
    <Button asChild variant={variant} className={className}>
      <a href={href} target="_blank" rel="noopener noreferrer">
        <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
          <path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2zm5.8 14.2c-.2.7-1.4 1.3-2 1.4-.5.1-1.2.1-1.9-.1a17 17 0 0 1-1.7-.6 13 13 0 0 1-5-4.4c-.4-.5-1.2-1.6-1.2-3.1s.8-2.2 1-2.5c.3-.3.6-.4.8-.4h.6c.2 0 .4 0 .6.5l.9 2.1c.1.2.1.4 0 .6l-.3.5-.4.5c-.1.1-.3.3-.1.6.2.3.8 1.3 1.7 2.1 1.2 1 2.1 1.4 2.4 1.5.3.2.5.1.7-.1l.9-1.1c.2-.3.4-.2.7-.1l2 1c.3.1.5.2.6.3.1.2.1.8-.1 1.4z" />
        </svg>
        Order on WhatsApp
      </a>
    </Button>
  )
}
