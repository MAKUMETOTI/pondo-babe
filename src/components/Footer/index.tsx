import type { Footer } from '@/payload-types'

import { FooterMenu } from '@/components/Footer/menu'
import { LogoIcon } from '@/components/icons/logo'
import { siteConfig } from '@/lib/site'
import { getCachedGlobal } from '@/utilities/getGlobals'
import Link from 'next/link'
import React from 'react'

const help = [
  { href: '/faq', label: 'FAQ' },
  { href: '/how-to-wear-a-clip-on-ponytail', label: 'How to wear a clip-on ponytail' },
  { href: '/faq#delivery', label: 'Paxi delivery' },
  { href: '/returns', label: 'Returns' },
  { href: '/privacy', label: 'Privacy policy (POPIA)' },
  { href: '/terms', label: 'Terms and conditions' },
]

export async function Footer() {
  const footer: Footer = await getCachedGlobal('footer', 1)()
  const menu = footer.navItems || []
  const year = new Date().getFullYear()
  const social = [
    { href: siteConfig.social.tiktok, label: 'TikTok' },
    { href: siteConfig.social.instagram, label: 'Instagram' },
    { href: siteConfig.social.facebook, label: 'Facebook' },
    { href: siteConfig.social.youtube, label: 'YouTube' },
  ].filter((s) => s.href)

  return (
    <footer className="mt-16 bg-brand-deep text-[#e9d8cc]">
      <div className="container grid gap-10 py-14 md:grid-cols-4">
        <div className="flex flex-col gap-3">
          <Link href="/" aria-label="PondoBabe home" className="[&_*]:!text-[#f5e8dd] [&_span_span]:!text-[#e0b196]">
            <LogoIcon />
          </Link>
          <p className="text-sm leading-relaxed">
            Clip-on ponytails for South African women who keep their hair, nails and makeup on point. Delivered to your nearest Paxi point.
          </p>
        </div>
        <nav aria-label="Shop">
          <h2 className="mb-3 font-display text-lg text-[#f5e8dd]">Shop</h2>
          <FooterMenu menu={menu} />
        </nav>
        <nav aria-label="Help">
          <h2 className="mb-3 font-display text-lg text-[#f5e8dd]">Help</h2>
          <ul className="flex flex-col gap-2 text-sm">
            {help.map((l) => (
              <li key={l.href}>
                <Link className="hover:underline" href={l.href}>
                  {l.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <div>
          <h2 className="mb-3 font-display text-lg text-[#f5e8dd]">Talk to us</h2>
          <p className="text-sm">
            WhatsApp{' '}
            <a className="underline" href={`https://wa.me/${siteConfig.whatsapp}`} rel="noopener noreferrer" target="_blank">
              {siteConfig.whatsappDisplay}
            </a>
          </p>
          <ul className="mt-3 flex flex-wrap gap-x-4 gap-y-2 text-sm">
            {social.map((s) => (
              <li key={s.label}>
                <a className="hover:underline" href={s.href} rel="noopener noreferrer me" target="_blank">
                  {s.label}
                </a>
              </li>
            ))}
          </ul>
          <p className="mt-4 text-xs opacity-80">We accept card, Apple Pay, Google Pay, instant EFT (Ozow), PayFast, Yoco and PayPal.</p>
        </div>
      </div>
      <div className="border-t border-white/10 py-6 text-xs">
        <div className="container flex flex-col gap-1 md:flex-row md:justify-between">
          <p>&copy; {year} PondoBabe. All prices in South African rand.</p>
          <p>Proudly South African</p>
        </div>
      </div>
    </footer>
  )
}
