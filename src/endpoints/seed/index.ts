import type { CollectionSlug, File, GlobalSlug, Payload, PayloadRequest } from 'payload'

import fs from 'fs/promises'
import path from 'path'
import { fileURLToPath } from 'url'

import { contactFormData } from './contact-form'
import { contactPageData } from './contact-page'

/**
 * Seeds the PondoBabe catalogue from the client's TikTok price lists (December 2026).
 * Images are branded placeholders until real product photos are supplied.
 * Stock levels are placeholders too: update them in the admin under Products > Variants.
 */

const dirname = path.dirname(fileURLToPath(import.meta.url))

const collections: CollectionSlug[] = [
  'categories',
  'media',
  'pages',
  'products',
  'forms',
  'form-submissions',
  'variants',
  'variantOptions',
  'variantTypes',
  'carts',
  'transactions',
  'addresses',
  'orders',
]

const globals: GlobalSlug[] = ['header', 'footer']

const PLACEHOLDER_STOCK = 20

/** Minimal Lexical rich text from plain paragraphs. */
const richText = (...paragraphs: string[]) => ({
  root: {
    type: 'root',
    direction: null,
    format: '' as const,
    indent: 0,
    version: 1,
    children: paragraphs.map((text) => ({
      type: 'paragraph',
      direction: null,
      format: '' as const,
      indent: 0,
      version: 1,
      textFormat: 0,
      textStyle: '',
      children: [{ type: 'text', detail: 0, format: 0, mode: 'normal', style: '', text, version: 1 }],
    })),
  },
})

const readImage = async (name: string): Promise<File> => {
  const data = await fs.readFile(path.join(dirname, 'images', `${name}.webp`))
  return { name: `pondobabe-${name}.webp`, data, mimetype: 'image/webp', size: data.byteLength }
}

export const seed = async ({ payload, req }: { payload: Payload; req: PayloadRequest }): Promise<void> => {
  payload.logger.info('Seeding PondoBabe catalogue...')

  await Promise.all(
    globals.map((global) =>
      payload.updateGlobal({ slug: global, data: { navItems: [] }, depth: 0, context: { disableRevalidate: true } }),
    ),
  )
  for (const collection of collections) {
    await payload.db.deleteMany({ collection, req, where: {} })
    if (payload.collections[collection].config.versions) await payload.db.deleteVersions({ collection, req, where: {} })
  }

  payload.logger.info('— Media and categories')
  const [straightImg, curlyImg, bouncyImg, heroImg] = await Promise.all(
    [
      ['straight', 'Straight clip-on ponytail, placeholder image'],
      ['curly', 'Curly clip-on ponytail, placeholder image'],
      ['bouncy', 'Double Drawn Brazilian Bouncy clip-on ponytail, placeholder image'],
      ['hero', 'PondoBabe clip-on ponytails, placeholder banner'],
    ].map(async ([name, alt]) => payload.create({ collection: 'media', data: { alt }, file: await readImage(name) })),
  )

  const [straightCat, curlyCat, premiumCat] = await Promise.all(
    [
      ['Straight ponytails', 'straight-ponytails'],
      ['Curly ponytails', 'curly-ponytails'],
      ['Premium Brazilian', 'premium-brazilian'],
    ].map(([title, slug]) => payload.create({ collection: 'categories', data: { title, slug } })),
  )

  payload.logger.info('— Variant types')
  const lengthType = await payload.create({ collection: 'variantTypes', data: { name: 'length', label: 'Length' } })
  const bundlesType = await payload.create({ collection: 'variantTypes', data: { name: 'bundles', label: 'Bundles' } })

  const opt = (label: string, value: string, variantType: number) =>
    payload.create({ collection: 'variantOptions', data: { label, value, variantType } })

  const l14 = await opt('14 inch', '14', lengthType.id)
  const l16 = await opt('16 inch', '16', lengthType.id)
  const l26 = await opt('26 inch', '26', lengthType.id)
  const l28 = await opt('28 inch', '28', lengthType.id)
  const l32 = await opt('32 inch', '32', lengthType.id)
  const b2 = await opt('2 bundles (less volume)', '2', bundlesType.id)
  const b3 = await opt('3 bundles (more volume, fuller)', '3', bundlesType.id)

  payload.logger.info('— Products')

  const straight = await payload.create({
    collection: 'products',
    depth: 0,
    data: {
      title: 'Straight Clip-On Ponytail',
      slug: 'straight-clip-on-ponytail',
      _status: 'published',
      categories: [straightCat.id],
      gallery: [{ image: straightImg.id }],
      enableVariants: true,
      variantTypes: [lengthType.id],
      inventory: 0,
      priceInZAREnabled: true,
      priceInZAR: 20000,
      layout: [],
      description: richText(
        'A sleek, silky straight clip-on ponytail that gives you an instant snatched look. The built-in comb and drawstring hold it securely on natural, relaxed, braided or short hair.',
        'Choose 26 inch for an everyday mid-back length, 28 inch for the lower back, or 32 inch for hip-length drama. Delivered to your nearest Paxi point for R100.',
      ),
      meta: {
        title: 'Straight Clip-On Ponytail, 26 to 32 inch, from R200',
        description:
          'Sleek straight clip-on ponytail in 26, 28 or 32 inch from R200. Drawstring comb clip for natural or relaxed hair. Paxi delivery R100 across South Africa.',
        image: straightImg.id,
      },
    } as any,
  })

  const curly = await payload.create({
    collection: 'products',
    depth: 0,
    data: {
      title: 'Curly Clip-On Ponytail',
      slug: 'curly-clip-on-ponytail',
      _status: 'published',
      categories: [curlyCat.id],
      gallery: [{ image: curlyImg.id }],
      enableVariants: false,
      inventory: PLACEHOLDER_STOCK,
      priceInZAREnabled: true,
      priceInZAR: 38000,
      layout: [],
      description: richText(
        'A full, bouncy curly clip-on ponytail for instant volume and a soft, romantic finish. Clips in with a comb and drawstring in under five minutes.',
      ),
      meta: {
        title: 'Curly Clip-On Ponytail, R380',
        description:
          'Full, bouncy curly clip-on ponytail for R380. Drawstring comb clip for natural or relaxed hair. Paxi delivery R100 across South Africa.',
        image: curlyImg.id,
      },
    } as any,
  })

  const bouncy = await payload.create({
    collection: 'products',
    depth: 0,
    data: {
      title: 'Double Drawn Brazilian Bouncy Clip-On Ponytail',
      slug: 'brazilian-bouncy-clip-on-ponytail',
      _status: 'published',
      categories: [premiumCat.id],
      gallery: [{ image: bouncyImg.id }],
      enableVariants: true,
      variantTypes: [lengthType.id, bundlesType.id],
      inventory: 0,
      priceInZAREnabled: true,
      priceInZAR: 120000,
      layout: [],
      description: richText(
        'Our premium ponytail, made from double drawn Brazilian hair. Double drawn means most of the short strands are removed, so it stays just as full at the ends as at the top, with a soft, bouncy curl.',
        'Choose 14 or 16 inch, then 2 bundles for a lighter everyday look or 3 bundles for a fuller, more voluminous finish.',
      ),
      meta: {
        title: 'Double Drawn Brazilian Bouncy Clip-On Ponytail, from R1,200',
        description:
          'Premium double drawn Brazilian bouncy clip-on ponytail, 14 or 16 inch, 2 or 3 bundles, from R1,200. Full to the ends. Paxi delivery R100 in South Africa.',
        image: bouncyImg.id,
      },
    } as any,
  })

  await payload.update({
    collection: 'products',
    id: straight.id,
    data: { relatedProducts: [curly.id, bouncy.id] } as any,
  })
  await payload.update({ collection: 'products', id: curly.id, data: { relatedProducts: [bouncy.id, straight.id] } as any })
  await payload.update({ collection: 'products', id: bouncy.id, data: { relatedProducts: [curly.id, straight.id] } as any })

  const variant = (product: number, options: number[], priceInZAR: number) =>
    payload.create({
      collection: 'variants',
      depth: 0,
      data: { product, options, inventory: PLACEHOLDER_STOCK, priceInZAREnabled: true, priceInZAR, _status: 'published' } as any,
    })

  await variant(straight.id, [l26.id], 20000)
  await variant(straight.id, [l28.id], 25000)
  await variant(straight.id, [l32.id], 35000)
  await variant(bouncy.id, [l14.id, b2.id], 120000)
  await variant(bouncy.id, [l14.id, b3.id], 180000)
  await variant(bouncy.id, [l16.id, b2.id], 140000)
  await variant(bouncy.id, [l16.id, b3.id], 210000)

  payload.logger.info('— Contact page')
  const contactForm = await payload.create({ collection: 'forms', depth: 0, data: contactFormData() })
  await payload.create({ collection: 'pages', depth: 0, data: contactPageData({ contactForm }), context: { disableRevalidate: true } })

  payload.logger.info('— Navigation')
  await Promise.all([
    payload.updateGlobal({
      slug: 'header',
      context: { disableRevalidate: true },
      data: {
        navItems: [
          { link: { type: 'custom', label: 'Shop all', url: '/shop' } },
          { link: { type: 'custom', label: 'Brazilian Bouncy', url: '/products/brazilian-bouncy-clip-on-ponytail' } },
          { link: { type: 'custom', label: 'How to wear', url: '/how-to-wear-a-clip-on-ponytail' } },
          { link: { type: 'custom', label: 'FAQ', url: '/faq' } },
          { link: { type: 'custom', label: 'Account', url: '/account' } },
        ],
      },
    }),
    payload.updateGlobal({
      slug: 'footer',
      context: { disableRevalidate: true },
      data: {
        navItems: [
          { link: { type: 'custom', label: 'Straight ponytails', url: '/products/straight-clip-on-ponytail' } },
          { link: { type: 'custom', label: 'Curly ponytails', url: '/products/curly-clip-on-ponytail' } },
          { link: { type: 'custom', label: 'Brazilian Bouncy', url: '/products/brazilian-bouncy-clip-on-ponytail' } },
          { link: { type: 'custom', label: 'Track my order', url: '/find-order' } },
          { link: { type: 'custom', label: 'Contact', url: '/contact' } },
        ],
      },
    }),
  ])

  // heroImg is uploaded for editors to use in CMS pages and social sharing.
  void heroImg
  payload.logger.info('Seeded PondoBabe catalogue.')
}
