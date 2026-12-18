/**
 * Business details used across the storefront, structured data and emails.
 * Values marked "to confirm" are read from the client's price list and need checking before launch.
 */
export const siteConfig = {
  name: 'PondoBabe',
  legalName: 'PondoBabe',
  url: process.env.NEXT_PUBLIC_SERVER_URL || 'https://pondobabe.co.za',
  description:
    'PondoBabe sells straight and curly clip-on ponytails online in South Africa, from R200, delivered nationwide to Paxi points for R100.',
  /** International format without +. Confirmed on the premium price list. */
  whatsapp: process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || '27716338862',
  whatsappDisplay: '071 633 8862',
  email: process.env.NEXT_PUBLIC_CONTACT_EMAIL || 'hello@pondobabe.co.za',
  country: 'ZA',
  locale: 'en_ZA',
  returnDays: 7,
  social: {
    tiktok: 'https://www.tiktok.com/@pondo_babe',
    instagram: process.env.NEXT_PUBLIC_INSTAGRAM_URL || '',
    facebook: process.env.NEXT_PUBLIC_FACEBOOK_URL || '',
    youtube: process.env.NEXT_PUBLIC_YOUTUBE_URL || '',
  },
}

export const sameAs = Object.values(siteConfig.social).filter(Boolean)
