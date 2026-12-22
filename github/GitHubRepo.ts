/** A repository of the user, as the target proxy endpoints GH1 and GH2 of F02 return it. */
export interface GitHubRepo {
    owner: string               // The owner of the repository. Always the user.
    name: string                // The name of the repository, e.g. "ape-tasks". It is the label shown in the app.
    description?: string        // What the repository is for. Missing when it has none.
    cloneURL: string            // The HTTPS clone URL, e.g. "https://github.com/nicolasances/ape-tasks.git".
    webURL: string              // The address of the repository on GitHub.
    defaultBranch: string       // The default branch, e.g. "main". It is the default of the base branch.
    pushedAt: string            // ISO instant of the last push.
}
