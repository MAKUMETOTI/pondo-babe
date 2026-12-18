import clsx from 'clsx'
import React from 'react'

/** PondoBabe wordmark, set in the brand serif so it renders crisply with no image request. */
export function LogoIcon({ className }: { className?: string }) {
  return (
    <span className={clsx('font-display text-2xl leading-none tracking-wide text-foreground whitespace-nowrap', className)}>
      Pondo<span className="text-brand-rose">Babe</span>
    </span>
  )
}
