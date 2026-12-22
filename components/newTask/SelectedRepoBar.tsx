import { Button, Icon, Row } from 'toto-design'
import { GitHubRepo } from '../../github/GitHubRepo'

/** The selected repo: its name, a link to it on GitHub (once known), and a control to clear the selection. */
export function SelectedRepoBar({ name, repo, onClear }: { name: string, repo?: GitHubRepo, onClear: () => void }) {

    return (
        <Row gap="3" justify="between">
            <Row gap="3">
                <span className="text-lg text-primary">{name}</span>
                {repo && <a href={repo.webURL} target="_blank" rel="noopener noreferrer" aria-label={`${name} on GitHub`} className="text-sm text-highlight"><Icon src="/icons/open-in-new.svg" size="s" /></a>}
            </Row>
            <Button variant="ghost" size="s" icon={<Icon src="/icons/close.svg" />} aria-label="Clear the selected repository" onClick={onClear} />
        </Row>
    )
}
