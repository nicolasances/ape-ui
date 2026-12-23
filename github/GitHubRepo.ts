/** A repository of the user, as ape-tasks `GET /github/repos` returns it. */
export interface GitHubRepo {
    owner: string               // The owner of the repository. The user, except for issues in other people's repos, which the client drops.
    name: string                // The name of the repository, e.g. "ape-tasks". It is the label shown in the app.
    description?: string        // What the repository is for. Missing when it has none.
    cloneURL: string            // The HTTPS clone URL, e.g. "https://github.com/nicolasances/ape-tasks.git".
    webURL: string              // The address of the repository on GitHub.
    defaultBranch: string       // The default branch, e.g. "main". It is the default of the base branch.
    pushedAt: string            // ISO instant of the last push.
}
