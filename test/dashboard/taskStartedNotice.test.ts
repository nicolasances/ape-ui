import assert from 'node:assert/strict'
import { consumeTaskStarted, FlagStorage, markTaskStarted } from '../../dashboard/taskStartedNotice'

/** An in-memory storage. */
function memoryStorage(): FlagStorage {

    const items = new Map<string, string>()

    return { getItem: key => items.get(key) ?? null, setItem: (key, value) => { items.set(key, value) }, removeItem: key => { items.delete(key) } }
}

describe('taskStartedNotice', () => {

    it('is not set on a normal visit', () => {

        assert.equal(consumeTaskStarted(memoryStorage()), false)
    })

    it('is set after a task was started', () => {

        const storage = memoryStorage()

        markTaskStarted(storage)

        assert.equal(consumeTaskStarted(storage), true)
    })

    it('is shown once: a reload finds it cleared', () => {

        const storage = memoryStorage()

        markTaskStarted(storage)
        consumeTaskStarted(storage)

        assert.equal(consumeTaskStarted(storage), false)
    })
})
