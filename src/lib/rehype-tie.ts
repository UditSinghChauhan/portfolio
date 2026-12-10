import { tieLeadingArticle, tieTrailingArticle, typeset } from './typography'

// Minimal hast shapes; enough for a text walk without adding unist utilities as dependencies.
type Text = { type: 'text'; value: string }
type Element = { type: 'element'; tagName: string; children: Node[] }
type Node = Text | Element | { type: string; children?: Node[] }

const isText = (n: Node | undefined): n is Text => n?.type === 'text'
const isElement = (n: Node | undefined): n is Element => n?.type === 'element'

function firstText(n: Node): Text | undefined {
  if (isText(n)) return n
  for (const c of 'children' in n ? (n.children ?? []) : []) {
    const t = firstText(c)
    if (t) return t
  }
  return undefined
}

function walk(node: Node): void {
  if (isElement(node) && (node.tagName === 'code' || node.tagName === 'pre')) return
  const children = 'children' in node ? (node.children ?? []) : []
  children.forEach((child, i) => {
    if (isText(child)) child.value = typeset(child.value)
    if (isElement(child) && child.tagName === 'a') {
      const before = children[i - 1]
      if (isText(before)) before.value = tieTrailingArticle(before.value)
      const lead = firstText(child)
      if (lead) lead.value = tieLeadingArticle(lead.value)
    }
    walk(child)
  })
}

/** Applies the site's display rules (src/lib/typography.ts) to MDX text, outside code. */
export function rehypeTie() {
  return (tree: Node) => walk(tree)
}
