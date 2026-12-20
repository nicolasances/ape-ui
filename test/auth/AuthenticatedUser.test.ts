import assert from 'node:assert/strict'
import { buildAuthenticatedUser } from '../../auth/AuthenticatedUser'
import { fakeJwt } from './tokens'

describe('buildAuthenticatedUser', () => {

    const totoToken = fakeJwt({ user: 'maja@example.com' })

    it('takes the email from the Toto token and keeps the token for the APIs', () => {

        const user = buildAuthenticatedUser(totoToken)

        assert.equal(user.email, 'maja@example.com')
        assert.equal(user.idToken, totoToken)
    })

    it('takes the name and picture from the Google credential', () => {

        const user = buildAuthenticatedUser(totoToken, fakeJwt({ name: 'Maja', picture: 'https://example.com/maja.png' }))

        assert.equal(user.name, 'Maja')
        assert.equal(user.picture, 'https://example.com/maja.png')
    })

    it('falls back to the email as name when there is no Google profile', () => {
        assert.equal(buildAuthenticatedUser(totoToken).name, 'maja@example.com')
    })

    it('ignores a Google credential that cannot be decoded', () => {
        assert.equal(buildAuthenticatedUser(totoToken, 'not-a-jwt').name, 'maja@example.com')
    })

    it('fails on a Toto token without a user', () => {
        assert.throws(() => buildAuthenticatedUser(fakeJwt({})), /no user/)
    })
})
