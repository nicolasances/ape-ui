import assert from 'node:assert/strict'
import { APP_NAV, currentNavItem, isCurrentLink, pageTitle } from '../../nav/appNav'

describe('APP_NAV', () => {

    it('lists Home first and Settings last', () => {
        assert.deepEqual(APP_NAV.map(item => item.href), ['/', '/settings'])
    })
})

describe('isCurrentLink', () => {

    it('marks Home as current on the home page only', () => {
        assert.equal(isCurrentLink('/', '/'), true)
        assert.equal(isCurrentLink('/', '/settings'), false)
    })

    it('marks a page as current on itself and on the pages under it', () => {
        assert.equal(isCurrentLink('/settings', '/settings'), true)
        assert.equal(isCurrentLink('/settings', '/settings/account'), true)
    })

    it('does not mark a page as current on a page that only shares its prefix', () => {
        assert.equal(isCurrentLink('/settings', '/settingsx'), false)
    })
})

describe('currentNavItem', () => {

    it('finds the item of the page being shown', () => {
        assert.equal(currentNavItem('/settings/account')?.label, 'Settings')
    })

    it('finds nothing on a page that is not in the menu', () => {
        assert.equal(currentNavItem('/unknown'), undefined)
    })
})

describe('pageTitle', () => {

    it('is the label of the current item', () => {
        assert.equal(pageTitle('/settings', 'My App'), 'Settings')
    })

    it('falls back to the app name on a page that is not in the menu', () => {
        assert.equal(pageTitle('/unknown', 'My App'), 'My App')
    })
})
