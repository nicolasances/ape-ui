import catalog from 'toto-design/tokens/catalog.json'

/** One token of the toto-design catalog, as far as this module reads it. */
interface CatalogToken {
    name: string        // The token name, e.g. color.surface.page.
    value: string       // The resolved value, e.g. a hex color.
}

/** Thrown when a token is not in the installed toto-design. */
export class UnknownTokenError extends Error {

    constructor(name: string) {

        super(`Unknown toto-design token: ${name}`)
    }
}

/**
 * The resolved value of a semantic token of toto-design.
 *
 * Use it only where CSS variables cannot be used, e.g. the PWA manifest or the theme-color meta tag. Everywhere else, style with the --tds-* variables or the preset classes.
 *
 * @param {string} name - The token name, e.g. color.surface.page.
 *
 * @returns {string} The value of the token.
 */
export function tokenValue(name: string): string {

    const token = (catalog.semantic as CatalogToken[]).find(candidate => candidate.name === name)

    if (!token) throw new UnknownTokenError(name)

    return token.value
}

/** The color of the browser bar and of the installed app's splash screen: the page surface, the background of AppShell. */
export const THEME_COLOR = tokenValue('color.surface.page')
