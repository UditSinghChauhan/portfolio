import * as runtime from 'react/jsx-runtime'
import type { ComponentType } from 'react'

// `never` props: any component fits, each typed for the props its MDX passes.
type MdxProps = { components?: Record<string, ComponentType<never>> }

/**
 * Renders Velite-compiled MDX. The code is our own build output (content/ compiled by Velite at build time),
 * evaluated on the server during prerendering; nothing here runs in the browser.
 */
export function MdxContent({ code, components }: { code: string } & MdxProps) {
  const Component = new Function(code)({ ...runtime }).default as ComponentType<MdxProps>
  return <Component components={components} />
}
