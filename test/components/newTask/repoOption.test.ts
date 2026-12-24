import assert from 'node:assert/strict'
import { splitName } from '../../../components/newTask/splitName'
import { activeOptionId, optionAttributes } from '../../../components/newTask/optionAttributes'

describe('splitName', () => {

    it('marks the typed text at the start of the name as the match', () => {

        assert.deepEqual(splitName('toto-terra', 'toto-'), [{ text: 'toto-', matched: true }, { text: 'terra', matched: false }])
    })

    it('finds the match in the middle of the name', () => {

        assert.deepEqual(splitName('toto-ms-auth', 'ms'), [{ text: 'toto-', matched: false }, { text: 'ms', matched: true }, { text: '-auth', matched: false }])
    })

    it('ignores upper and lower case, and keeps the case of the name', () => {

        assert.deepEqual(splitName('Toto-UI', 'toto-ui'), [{ text: 'Toto-UI', matched: true }])
        assert.deepEqual(splitName('ape-UI', 'ui'), [{ text: 'ape-', matched: false }, { text: 'UI', matched: true }])
    })

    it('uses the first match only', () => {

        assert.deepEqual(splitName('toto-toto', 'toto'), [{ text: 'toto', matched: true }, { text: '-toto', matched: false }])
    })

    it('is all unmatched when the text is not in the name, or is empty', () => {

        assert.deepEqual(splitName('ape-ui', 'xyz'), [{ text: 'ape-ui', matched: false }])
        assert.deepEqual(splitName('ape-ui', ''), [{ text: 'ape-ui', matched: false }])
    })
})

describe('optionAttributes', () => {

    it('makes an option with an id built from the list and the index', () => {

        assert.deepEqual(optionAttributes('list', 2, -1), { id: 'list-option-2', role: 'option', 'aria-selected': false })
    })

    it('selects only the active option', () => {

        assert.equal(optionAttributes('list', 1, 1)['aria-selected'], true)
        assert.equal(optionAttributes('list', 0, 1)['aria-selected'], false)
    })
})

describe('activeOptionId', () => {

    it('is the id of the active option, so the field can point to it', () => {

        assert.equal(activeOptionId('list', 2), optionAttributes('list', 2, 2).id)
    })

    it('is undefined when nothing is active', () => {

        assert.equal(activeOptionId('list', -1), undefined)
    })
})
