import assert from 'node:assert/strict'
import { DebouncedSearch, SearchState } from '../../github/DebouncedSearch'

const wait = (ms: number) => new Promise(resolve => setTimeout(resolve, ms))

/** A search whose answer for each text is released by the test. */
function controlledSearch() {

    const calls: string[] = []
    const releases = new Map<string, (results: string[]) => void>()
    const search = (text: string) => { calls.push(text); return new Promise<string[]>(resolve => releases.set(text, resolve)) }

    return { calls, releases, search }
}

describe('DebouncedSearch', () => {

    it('stays idle under 2 characters, trimmed, and never searches', async () => {

        const { calls, search } = controlledSearch()
        const states: SearchState<string>[] = []
        const debounced = new DebouncedSearch(search, state => states.push(state), 5)

        debounced.type('a')
        debounced.type(' b ')
        await wait(20)

        assert.deepEqual(states, [{ phase: 'idle' }, { phase: 'idle' }])
        assert.deepEqual(calls, [])
    })

    it('searches once, for the final text, after the typing pauses', async () => {

        const { calls, releases, search } = controlledSearch()
        const states: SearchState<string>[] = []
        const debounced = new DebouncedSearch(search, state => states.push(state), 20)

        debounced.type('ap')
        debounced.type('ape')
        debounced.type('ape-')
        await wait(40)
        releases.get('ape-')?.(['ape-ui'])
        await wait(0)

        assert.deepEqual(calls, ['ape-'])
        assert.deepEqual(states.at(-1), { phase: 'ready', results: ['ape-ui'] })
    })

    it('does not search before the delay has passed', async () => {

        const { calls, search } = controlledSearch()
        const debounced = new DebouncedSearch(search, () => {}, 50)

        debounced.type('ape')
        await wait(10)

        assert.deepEqual(calls, [])
        debounced.dispose()
    })

    it('drops an older answer that arrives after the answer to the latest text', async () => {

        const { releases, search } = controlledSearch()
        const states: SearchState<string>[] = []
        const debounced = new DebouncedSearch(search, state => states.push(state), 5)

        debounced.type('ape')
        await wait(15)
        debounced.type('toto')
        await wait(15)
        releases.get('toto')?.(['toto-ui'])
        await wait(0)
        releases.get('ape')?.(['ape-ui'])
        await wait(0)

        assert.deepEqual(states.at(-1), { phase: 'ready', results: ['toto-ui'] })
        assert.equal(states.filter(state => state.phase === 'ready').length, 1)
    })

    it('drops the answer of a search that was running when the text became too short', async () => {

        const { releases, search } = controlledSearch()
        const states: SearchState<string>[] = []
        const debounced = new DebouncedSearch(search, state => states.push(state), 5)

        debounced.type('ape')
        await wait(15)
        debounced.type('a')
        releases.get('ape')?.(['ape-ui'])
        await wait(0)

        assert.deepEqual(states.at(-1), { phase: 'idle' })
    })

    it('reports an error for the latest text, and ignores the failure of an older one', async () => {

        const outcomes = new Map<string, () => Promise<string[]>>([['ape', () => wait(30).then(() => { throw new Error('late') })], ['toto', () => Promise.resolve(['toto-ui'])]])
        const states: SearchState<string>[] = []
        const debounced = new DebouncedSearch(text => outcomes.get(text)!(), state => states.push(state), 5)

        debounced.type('ape')
        await wait(15)
        debounced.type('toto')
        await wait(60)

        assert.deepEqual(states.at(-1), { phase: 'ready', results: ['toto-ui'] })

        const failing = new DebouncedSearch<string>(() => Promise.reject(new Error('down')), state => states.push(state), 5)

        failing.type('ape')
        await wait(20)

        assert.deepEqual(states.at(-1), { phase: 'error' })
    })

    it('goes idle on reset and drops what was running', async () => {

        const { releases, search } = controlledSearch()
        const states: SearchState<string>[] = []
        const debounced = new DebouncedSearch(search, state => states.push(state), 5)

        debounced.type('ape')
        await wait(15)
        debounced.reset()
        releases.get('ape')?.(['ape-ui'])
        await wait(0)

        assert.deepEqual(states.at(-1), { phase: 'idle' })
    })
})
