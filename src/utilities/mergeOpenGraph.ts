import type { Metadata } from 'next'

const defaultOpenGraph: Metadata['openGraph'] = {
  type: 'website',
  description: 'Clip-on ponytails in South Africa from R200. Straight, curly and Brazilian Bouncy, delivered to Paxi points for R100.',
  images: [
    {
      url: '/og-image.jpg',
      width: 1200,
      height: 675,
      alt: 'PondoBabe clip-on ponytails',
    },
  ],
  siteName: 'PondoBabe',
  title: 'PondoBabe | Clip-On Ponytails South Africa',
  locale: 'en_ZA',
}

export const mergeOpenGraph = (og?: Partial<Metadata['openGraph']>): Metadata['openGraph'] => {
  return {
    ...defaultOpenGraph,
    ...og,
    images: og?.images ? og.images : defaultOpenGraph.images,
  }
}
