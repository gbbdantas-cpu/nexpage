import type { Lang } from '../i18n'

/** Text that is the same in every language, or one version per language. */
export type Text = string | Record<Lang, string>

export interface Project {
  /** Short unique name in lower case, for example 'acme-store'. */
  id: string
  name: string
  category: Text
  /** One or two sentences. */
  description: Text
  technologies: string[]
  /** Screenshot, 1600 x 1000, WebP. Put the file in src/assets/projects and import it at the top of this file. */
  image: string
  /** Address of the published website. Leave out if it is not public. */
  url?: string
}

/**
 * Every project on the website comes from this list, newest first. While it is empty, the page says
 * "Projects coming soon." Add only real, finished work that the client agreed to show.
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
 *   },
 */
export const projects: Project[] = [{
  id: 'jj-pizza-express',
  name: 'J&J Pizza Express',
  category: { en: 'Restaurant · Concept', 'pt-BR': 'Pizzaria · Demonstração', 'fr-CA': 'Pizzeria · Démonstration' },
  description: {
    en: 'From customizing a pizza on a phone to tracking pickup orders in the kitchen. Explore the menu, checkout and staff dashboard.',
    'pt-BR': 'Da escolha dos ingredientes pelo celular ao preparo na cozinha. Veja o cardápio, a finalização da compra e o painel de pedidos para retirada.',
    'fr-CA': 'Du choix des garnitures sur mobile à la préparation en cuisine. Découvrez le menu, le paiement et le suivi des commandes à emporter.',
  },
  technologies: ['Next.js', 'TypeScript', 'PostgreSQL', 'Stripe'],
  image: './jj/home.webp',
  url: './jj/',
}]

