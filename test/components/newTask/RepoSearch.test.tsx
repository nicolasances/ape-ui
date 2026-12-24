import assert from 'node:assert/strict'
import { renderToStaticMarkup } from 'react-dom/server'
import { RepoSearch } from '../../../components/newTask/RepoSearch'
import { newTaskPath } from '../../../components/newTask/newTaskPath'
import { suggestionKeyAction } from '../../../components/newTask/suggestionKeys'

const noop = () => {}

describe('suggestionKeyAction', () => {

    it('moves down and wraps to the first', () => {

        assert.deepEqual(suggestionKeyAction('ArrowDown', -1, 3), { kind: 'move', activeIndex: 0 })
        assert.deepEqual(suggestionKeyAction('ArrowDown', 2, 3), { kind: 'move', activeIndex: 0 })
    })

    it('moves up and wraps to the last', () => {

        assert.deepEqual(suggestionKeyAction('ArrowUp', -1, 3), { kind: 'move', activeIndex: 2 })
        assert.deepEqual(suggestionKeyAction('ArrowUp', 0, 3), { kind: 'move', activeIndex: 2 })
        assert.deepEqual(suggestionKeyAction('ArrowUp', 2, 3), { kind: 'move', activeIndex: 1 })
    })

    it('selects with Enter only when a suggestion is active', () => {

        assert.deepEqual(suggestionKeyAction('Enter', 1, 3), { kind: 'select' })
        assert.equal(suggestionKeyAction('Enter', -1, 3), undefined)
    })

    it('closes with Escape, and ignores arrows without suggestions and other keys', () => {

        assert.deepEqual(suggestionKeyAction('Escape', -1, 0), { kind: 'close' })
        assert.equal(suggestionKeyAction('ArrowDown', -1, 0), undefined)
        assert.equal(suggestionKeyAction('a', 0, 3), undefined)
    })
})

describe('newTaskPath', () => {

    it('keeps the repo in the query, encoded', () => {

        assert.equal(newTaskPath('ape-tasks'), '/tasks/new?repo=ape-tasks')
        assert.equal(newTaskPath('a b'), '/tasks/new?repo=a%20b')
    })

    it('is the bare page without a repo', () => {

        assert.equal(newTaskPath(), '/tasks/new')
    })
})

describe('RepoSearch', () => {

    it('is a combobox that announces the open list', () => {

        const html = renderToStaticMarkup(<RepoSearch text="ape" state={{ phase: 'loading' }} onTextChange={noop} onSelect={noop} />)

        assert.match(html, /role="combobox"/)
        assert.match(html, /aria-expanded="true"/)
        assert.match(html, /aria-autocomplete="list"/)
        assert.match(html, /aria-label="Find a repository"/)
        assert.match(html, /placeholder="Search"/)
    })

    it('has no visible label', () => {

        const html = renderToStaticMarkup(<RepoSearch text="" state={{ phase: 'idle' }} onTextChange={noop} onSelect={noop} />)

        assert.doesNotMatch(html, /<label/)
        assert.match(html, /type="search"/)
    })

    it('is collapsed while idle', () => {

        assert.match(renderToStaticMarkup(<RepoSearch text="" state={{ phase: 'idle' }} onTextChange={noop} onSelect={noop} />), /aria-expanded="false"/)
    })
})
