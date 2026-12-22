import assert from 'node:assert/strict'
import { renderToStaticMarkup } from 'react-dom/server'
import { UserAvatar, initialOf } from '../../../components/frame/UserAvatar'

describe('initialOf', () => {

    it('is the first letter, upper case', () => assert.equal(initialOf('maja'), 'M'))

    it('ignores leading spaces', () => assert.equal(initialOf('  nicolas'), 'N'))

    it('is a question mark for an empty name', () => assert.equal(initialOf('  '), '?'))
})

describe('UserAvatar', () => {

    it('shows the picture when there is one', () => {

        const html = renderToStaticMarkup(<UserAvatar name="Maja" picture="https://example.com/maja.png" />)

        assert.match(html, /<img[^>]+src="https:\/\/example.com\/maja.png"/)
        assert.doesNotMatch(html, />M</)
    })

    it('shows the initial when there is no picture', () => {

        const html = renderToStaticMarkup(<UserAvatar name="maja" />)

        assert.match(html, />M</)
        assert.doesNotMatch(html, /<img/)
    })

    it('is ringed with the highlight token', () => {

        assert.match(renderToStaticMarkup(<UserAvatar name="Maja" />), /border-highlight/)
    })
})
