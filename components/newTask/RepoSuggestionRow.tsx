import { Icon } from 'toto-design'
import { GitHubRepo } from '../../github/GitHubRepo'
import { OptionAttributes } from './optionAttributes'
import { splitName } from './splitName'

interface RepoSuggestionRowProps {
    repo: GitHubRepo
    typed: string                   // The text typed in the search field: its match in the name is shown in regular weight.
    age: string                     // Time since the last push, e.g. "3 days ago".
    active: boolean
    attributes: OptionAttributes
    onActivate: () => void
    onSelect: () => void
}

/**
 * One result of the repository search, on one line: the repo icon, the name (the match with the typed text in regular weight, the rest bold), the description in smaller secondary text (not on phones), and the age on the right.
 * Long names and descriptions are cut with "…", never the age. The active row is dark with light text and a highlighted icon. Hovering activates the row, like the keyboard does.
 * The row keeps the focus in the field when pressed, so the dropdown does not close before the click selects.
 */
export function RepoSuggestionRow({ repo, typed, age, active, attributes, onActivate, onSelect }: RepoSuggestionRowProps) {

    return (
        <li {...attributes} className={`flex items-center gap-3 p-2 rounded-md cursor-pointer ${active ? 'bg-surface-accent text-on-accent' : 'text-primary'}`}
            onMouseEnter={onActivate} onMouseDown={event => event.preventDefault()} onClick={onSelect}>
            <Icon src="/icons/repo.svg" size="s" color={active ? 'highlight' : undefined} />
            <span className="min-w-0 truncate text-base">{splitName(repo.name, typed).map((part, index) => <span key={index} className={part.matched ? undefined : 'font-bold'}>{part.text}</span>)}</span>
            {repo.description && <span className={`hidden min-w-0 flex-1 truncate text-sm md:block ${active ? 'text-on-accent' : 'text-secondary'}`}>{repo.description}</span>}
            <span className={`ml-auto shrink-0 whitespace-nowrap text-xs ${active ? 'text-on-accent' : 'text-secondary'}`}>{age}</span>
        </li>
    )
}
