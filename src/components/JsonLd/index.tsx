import React from 'react'

/** Renders schema.org JSON-LD. `<` is escaped so CMS text can't break out of the script tag. */
export const JsonLd: React.FC<{ data: unknown }> = ({ data }) => (
  <script
    type="application/ld+json"
    dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, '\\u003c') }}
  />
)
