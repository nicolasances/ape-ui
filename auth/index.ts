/**
 * Sign-in with Google and toto-ms-auth, for the whole app.
 *
 * This folder is planned to move to toto-react. Keep the app importing only from here ('../auth'), so the move is a change of import.
 */
export { AuthProvider, useAuth } from './AuthContext'
export type { AuthState, AuthStatus } from './AuthContext'
export { AuthGuard } from './AuthGuard'
export type { AuthenticatedUser } from './AuthenticatedUser'
