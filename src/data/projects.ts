import type { Lang } from '../i18n'

/** Text that is the same in every language, or one version per language. */
export type Text = string | Record<Lang, string>

export interface Project {
  /** Short unique name in lower case, for example 'acme-store'. */
  id: string
  name: string
  category: Text
  description: Text
  technologies: string[]
  /** Screenshot, 1600 x 1200 (4:3), WebP. Its edges may be cropped a little. Put the file in src/assets/projects and import it at the top of this file. */
  image: string
  /** Address of the published website. Leave out if it is not public. */
  url?: string
  /** One paragraph per entry. Shown when the visitor opens "Project details". */
  details?: Text[]
}

/**
 * Every project on the website comes from this list, newest first. While it is empty, the page says that
 * the next chapter is being built. Add only real, finished work that the client agreed to show.
 *
 * Example:
 *
 *   import acme from '../assets/projects/acme-store.webp'
 *
 *   {
 *     id: 'acme-store',
 *     name: 'Acme Store',
 *     category: { en: 'E-commerce', 'pt-BR': 'E-commerce', 'fr-CA': 'Commerce en ligne' },
 *     description: { en: '…', 'pt-BR': '…', 'fr-CA': '…' },
 *     technologies: ['React', 'TypeScript'],
 *     image: acme,
 *     url: 'https://example.com',
 *     details: [{ en: '…', 'pt-BR': '…', 'fr-CA': '…' }],
 *   },
 */
export const projects: Project[] = []
