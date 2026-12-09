/** Translate Firebase error codes into messages a user can act on (Lecture 7: Auth errors). */
export function friendlyError(e: unknown): string {
  const code = (e as { code?: string })?.code ?? '';
  switch (code) {
    case 'auth/invalid-email':
      return 'That email address is not valid.';
    case 'auth/missing-password':
      return 'Please enter your password.';
    case 'auth/weak-password':
      return 'Password must be at least 6 characters.';
    case 'auth/email-already-in-use':
      return 'An account already exists with this email. Try signing in.';
    case 'auth/invalid-credential':
    case 'auth/wrong-password':
    case 'auth/user-not-found':
      return 'Email or password is incorrect.';
    case 'auth/too-many-requests':
      return 'Too many attempts. Please wait a minute and try again.';
    case 'auth/network-request-failed':
      return 'No internet connection. Check your network and try again.';
    case 'auth/requires-recent-login':
      return 'For security, please enter your password again.';
    case 'permission-denied':
      return 'You are not allowed to do that (blocked by security rules).';
    case 'unavailable':
      return 'The server is unreachable. Your change will sync when you are back online.';
    default:
      return (e as Error)?.message ?? 'Something went wrong.';
  }
}
