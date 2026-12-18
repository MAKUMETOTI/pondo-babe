import React from 'react'

/** Simple, readable layout for policy pages. Marked as placeholder until the client's own wording is supplied. */
export const LegalPage: React.FC<{ title: string; updated: string; children: React.ReactNode }> = ({ title, updated, children }) => (
  <article className="container max-w-3xl py-12 prose dark:prose-invert prose-headings:font-display">
    <h1>{title}</h1>
    <p className="text-sm text-muted-foreground">
      Last updated {updated}. Placeholder wording: PondoBabe to review with a legal adviser before launch.
    </p>
    {children}
  </article>
)
