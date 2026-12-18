import type { Product } from '@/payload-types'

import Link from 'next/link'
import React from 'react'
import clsx from 'clsx'
import { Media } from '@/components/Media'
import { Price } from '@/components/Price'

type Props = {
  product: Partial<Product>
}

export const ProductGridItem: React.FC<Props> = ({ product }) => {
  const { gallery, priceInZAR, title } = product

  const variantPrices = (product.variants?.docs || [])
    .map((v) => (typeof v === 'object' ? v?.priceInZAR : null))
    .filter((p): p is number => typeof p === 'number')
  const price = variantPrices.length ? Math.min(...variantPrices) : priceInZAR
  const isRange = variantPrices.length > 1 && new Set(variantPrices).size > 1

  const image =
    gallery?.[0]?.image && typeof gallery[0]?.image !== 'string' ? gallery[0]?.image : false

  return (
    <Link className="relative inline-block h-full w-full group" href={`/products/${product.slug}`}>
      {image ? (
        <Media
          className={clsx(
            'relative aspect-square object-cover border rounded-2xl bg-card overflow-hidden',
          )}
          height={600}
          imgClassName={clsx('h-full w-full object-cover rounded-2xl', {
            'transition duration-300 ease-in-out group-hover:scale-102': true,
          })}
          resource={image}
          width={600}
        />
      ) : null}

      <div className="mt-4 flex flex-col gap-1">
        <h3 className="font-display text-lg leading-snug group-hover:underline">{title}</h3>
        {typeof price === 'number' && (
          <div className="flex items-baseline gap-1 text-brand-gold font-semibold">
            {isRange && <span className="text-sm font-normal text-muted-foreground">From</span>}
            <Price as="span" amount={price} />
          </div>
        )}
      </div>
    </Link>
  )
}
