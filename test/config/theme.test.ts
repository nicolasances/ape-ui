import assert from 'node:assert/strict'
import { THEME_COLOR, tokenValue } from '../../config/theme'

describe('tokenValue', () => {

    it('resolves a semantic color token to its value', () => {
        assert.match(tokenValue('color.surface.page'), /^#[0-9a-f]{6}$/i)
    })

    it('fails on a token that does not exist', () => {
        assert.throws(() => tokenValue('color.surface.nope'), /color\.surface\.nope/)
    })
})

describe('THEME_COLOR', () => {

    it('is the page surface, so the browser bar matches AppShell', () => {
        assert.equal(THEME_COLOR, tokenValue('color.surface.page'))
    })
})
