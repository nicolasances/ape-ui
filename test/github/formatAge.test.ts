import assert from 'node:assert/strict'
import { formatAge } from '../../github/formatAge'

describe('formatAge', () => {

    const now = new Date(2026, 11, 22, 12, 0)
    const ago = (milliseconds: number) => new Date(now.getTime() - milliseconds).toISOString()
    const MINUTE = 60 * 1000
    const HOUR = 60 * MINUTE
    const DAY = 24 * HOUR

    it('says "just now" under a minute, and for a time in the future', () => {

        assert.equal(formatAge(ago(59_000), now), 'just now')
        assert.equal(formatAge(ago(-5 * MINUTE), now), 'just now')
    })

    it('counts minutes and hours, rounding down', () => {

        assert.equal(formatAge(ago(MINUTE), now), '1 minute ago')
        assert.equal(formatAge(ago(59 * MINUTE), now), '59 minutes ago')
        assert.equal(formatAge(ago(HOUR), now), '1 hour ago')
        assert.equal(formatAge(ago(23 * HOUR + 59 * MINUTE), now), '23 hours ago')
    })

    it('counts days up to 6, then weeks up to 4, then months, then years', () => {

        assert.equal(formatAge(ago(3 * DAY), now), '3 days ago')
        assert.equal(formatAge(ago(6 * DAY), now), '6 days ago')
        assert.equal(formatAge(ago(7 * DAY), now), '1 week ago')
        assert.equal(formatAge(ago(13 * DAY), now), '1 week ago')
        assert.equal(formatAge(ago(14 * DAY), now), '2 weeks ago')
        assert.equal(formatAge(ago(29 * DAY), now), '4 weeks ago')
        assert.equal(formatAge(ago(30 * DAY), now), '1 month ago')
        assert.equal(formatAge(ago(364 * DAY), now), '12 months ago')
        assert.equal(formatAge(ago(365 * DAY), now), '1 year ago')
        assert.equal(formatAge(ago(800 * DAY), now), '2 years ago')
    })
})
