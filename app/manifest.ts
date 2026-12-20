import type { MetadataRoute } from 'next'
import { APP_DESCRIPTION, APP_NAME, APP_SHORT_NAME } from '../config/app'
import { THEME_COLOR } from '../config/theme'

/**
 * The PWA manifest, served at /manifest.webmanifest, so the app can be installed on a phone's home screen and opens without browser bars.
 */
export default function manifest(): MetadataRoute.Manifest {

    return {
        name: APP_NAME,
        short_name: APP_SHORT_NAME,
        description: APP_DESCRIPTION,
        start_url: '/',
        display: 'standalone',
        background_color: THEME_COLOR,
        theme_color: THEME_COLOR,
        icons: [{ src: '/app-icon.svg', sizes: 'any', type: 'image/svg+xml', purpose: 'any' }],
    }
}
