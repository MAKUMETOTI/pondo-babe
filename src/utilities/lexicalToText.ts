/** Flattens Lexical rich text to plain text for meta descriptions and schema. */
export const lexicalToText = (value: unknown): string => {
  const walk = (node: any): string => {
    if (!node) return ''
    if (typeof node.text === 'string') return node.text
    const children = Array.isArray(node.children) ? node.children.map(walk).join('') : ''
    return ['paragraph', 'heading', 'listitem', 'quote'].includes(node.type) ? `${children} ` : children
  }
  const root = (value as any)?.root
  return root ? walk(root).replace(/\s+/g, ' ').trim() : ''
}
