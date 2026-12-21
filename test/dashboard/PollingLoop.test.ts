import assert from 'node:assert/strict'
import { PollingEnvironment, PollingLoop } from '../../dashboard/PollingLoop'

/** A page whose visibility and clock the test drives. */
class FakePage implements PollingEnvironment {

    visible = true
    tick: (() => void) | undefined
    intervalMs: number | undefined
    onVisibilityChange: (() => void) | undefined

    isVisible() { return this.visible }
    setInterval(callback: () => void, ms: number) { this.tick = callback; this.intervalMs = ms; return 1 }
    clearInterval() { this.tick = undefined }
    listenToVisibility(callback: () => void) { this.onVisibilityChange = callback; return () => { this.onVisibilityChange = undefined } }

    hide() { this.visible = false; this.onVisibilityChange?.() }
    show() { this.visible = true; this.onVisibilityChange?.() }
}

/** Lets a finished poll settle. */
const settle = () => new Promise(resolve => setTimeout(resolve, 0))

describe('PollingLoop', () => {

    it('polls right away when started on a visible page, then every interval', async () => {

        const page = new FakePage()
        let polls = 0
        new PollingLoop(async () => { polls++ }, 10_000, page).start()

        await settle()
        page.tick?.()

        assert.equal(page.intervalMs, 10_000)
        assert.equal(polls, 2)
    })

    it('does not poll while the page is hidden', () => {

        const page = new FakePage()
        let polls = 0
        new PollingLoop(async () => { polls++ }, 10_000, page).start()

        page.hide()
        page.tick?.()

        assert.equal(polls, 1)
    })

    it('polls right away when the page becomes visible again', async () => {

        const page = new FakePage()
        let polls = 0
        new PollingLoop(async () => { polls++ }, 10_000, page).start()

        await settle()
        page.hide()
        page.show()

        assert.equal(polls, 2)
    })

    it('skips a poll while the previous one has not answered', async () => {

        const page = new FakePage()
        let polls = 0
        let answer: () => void = () => {}
        new PollingLoop(() => { polls++; return new Promise<void>(resolve => { answer = resolve }) }, 10_000, page).start()

        page.tick?.()
        answer()
        await Promise.resolve()
        await Promise.resolve()
        page.tick?.()

        assert.equal(polls, 2)
    })

    it('polls again after a poll that failed', async () => {

        const page = new FakePage()
        let polls = 0
        new PollingLoop(async () => { polls++; throw new Error('down') }, 10_000, page).start()

        await new Promise(resolve => setTimeout(resolve, 0))
        page.tick?.()

        assert.equal(polls, 2)
    })

    it('stops polling and listening once stopped', () => {

        const page = new FakePage()
        const loop = new PollingLoop(async () => {}, 10_000, page)
        loop.start()

        loop.stop()

        assert.equal(page.tick, undefined)
        assert.equal(page.onVisibilityChange, undefined)
    })
})
