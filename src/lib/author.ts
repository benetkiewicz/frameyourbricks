import { SITE } from './builds'

export const ABOUT_URL = '/about/'
export const AUTHOR = { name: 'Piotr Benetkiewicz', site: 'https://benetkiewicz.pl' }

/** The shared @id lets search engines read every mention as one person. Only the about page describes that person in full. */
export const AUTHOR_REF = { '@type': 'Person', '@id': `${SITE}${ABOUT_URL}#piotr`, name: AUTHOR.name, url: SITE + ABOUT_URL }
