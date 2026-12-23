import assert from 'node:assert/strict'
import { renderToStaticMarkup } from 'react-dom/server'
import { RepoSearch } from '../../../components/newTask/RepoSearch'
import { RepoSuggestions } from '../../../components/newTask/RepoSuggestions'
import { isSearchShortcut, ShortcutKey } from '../../../components/newTask/searchShortcut'
import { newTaskPath } from '../../../components/newTask/newTaskPath'
import { suggestionKeyAction } from '../../../components/newTask/suggestionKeys'
import { fixtureGitHubAPI } from '../../fixtures/fakeGitHub'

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

describe('RepoSuggestions', () => {

    const render = (state: Parameters<typeof RepoSuggestions>[0]['state'], activeIndex = -1) => renderToStaticMarkup(<RepoSuggestions id="x" state={state} activeIndex={activeIndex} onSelect={noop} />)

    it('shows nothing while idle', () => {

        assert.equal(render({ phase: 'idle' }), '')
    })

    it('shows the name and the description of each suggestion, and marks the active one', async () => {

        const results = await fixtureGitHubAPI().searchRepos('toto-terra')

        const html = render({ phase: 'ready', results }, 0)

        assert.match(html, /toto-terra-gke|toto-terra/)
        assert.match(html, /Terraform for the Toto infrastructure/)
        assert.equal(html.match(/bg-state-hover/g)?.length, 1)
    })

    it('shows searching, no match and failure messages', () => {

        assert.match(render({ phase: 'loading' }), /Searching/)
        assert.match(render({ phase: 'ready', results: [] }), /No repositories match/)
        assert.match(render({ phase: 'error' }), /Search failed/)
    })
})

describe('RepoSearch', () => {

    it('is a combobox that announces the open list', () => {

        const html = renderToStaticMarkup(<RepoSearch inputRef={{ current: null }} text="ape" state={{ phase: 'loading' }} onTextChange={noop} onSelect={noop} />)

        assert.match(html, /role="combobox"/)
        assert.match(html, /aria-expanded="true"/)
        assert.match(html, /aria-autocomplete="list"/)
        assert.match(html, /aria-label="Find a repository"/)
        assert.match(html, /placeholder="Search"/)
    })

    it('has no visible label, and shows the "/" key hint', () => {

        const html = renderToStaticMarkup(<RepoSearch inputRef={{ current: null }} text="" state={{ phase: 'idle' }} onTextChange={noop} onSelect={noop} />)

        assert.doesNotMatch(html, /<label/)
        assert.match(html, /<kbd[^>]*>\/<\/kbd>/)
    })

    it('is collapsed while idle', () => {

        assert.match(renderToStaticMarkup(<RepoSearch inputRef={{ current: null }} text="" state={{ phase: 'idle' }} onTextChange={noop} onSelect={noop} />), /aria-expanded="false"/)
    })
})

describe('isSearchShortcut', () => {

    const press = (overrides: Partial<ShortcutKey> = {}): ShortcutKey => ({ key: '/', ctrlKey: false, metaKey: false, altKey: false, targetTag: 'BODY', targetEditable: false, ...overrides })

    it('is "/" pressed on the page', () => {

        assert.equal(isSearchShortcut(press(), false), true)
    })

    it('ignores other keys and "/" with Ctrl, Cmd or Alt', () => {

        assert.equal(isSearchShortcut(press({ key: 'a' }), false), false)
        assert.equal(isSearchShortcut(press({ ctrlKey: true }), false), false)
        assert.equal(isSearchShortcut(press({ metaKey: true }), false), false)
        assert.equal(isSearchShortcut(press({ altKey: true }), false), false)
    })

    it('is off while typing in a field', () => {

        for (const targetTag of ['INPUT', 'TEXTAREA', 'SELECT']) assert.equal(isSearchShortcut(press({ targetTag }), false), false)

        assert.equal(isSearchShortcut(press({ targetEditable: true }), false), false)
    })

    it('is off while the confirmation overlay is open', () => {

        assert.equal(isSearchShortcut(press(), true), false)
    })
})
