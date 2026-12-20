/** Map Firebase Auth error codes to friendly, non-leaky messages. */

const MESSAGES: Record<string, string> = {
  'auth/invalid-credential': 'That email or password doesn’t match an account. Please try again.',
  'auth/invalid-email': 'That email address doesn’t look right.',
  'auth/missing-email': 'Please enter your email address.',
  'auth/missing-password': 'Please enter your password.',
  'auth/user-not-found': 'That email or password doesn’t match an account. Please try again.',
  'auth/wrong-password': 'That email or password doesn’t match an account. Please try again.',
  'auth/user-disabled': 'This account has been disabled.',
  'auth/email-already-in-use': 'An account with that email already exists. Try signing in instead.',
  'auth/weak-password': 'Your password needs to be at least 6 characters long.',
  'auth/too-many-requests': 'Too many attempts. Please wait a moment and try again.',
  'auth/network-request-failed': 'Network error. Check your connection and try again.',
  'auth/operation-not-allowed': 'Email and password sign-in isn’t enabled for this Firebase project yet.',
  'auth/unauthorized-domain': 'This domain isn’t authorised in your Firebase Auth settings.',
  'auth/configuration-not-found': 'Authentication isn’t configured for this Firebase project yet.',
  'auth/internal-error': 'Something went wrong on our end. Please try again.',
  'auth/invalid-api-key': 'The Firebase API key looks invalid. Check your environment variables.',
  'auth/app-not-authorized': 'This app isn’t authorised to use Firebase Auth.',
};

const FALLBACK = 'We couldn’t complete that request. Please try again.';

export function getAuthErrorMessage(error: unknown): string {
  if (error && typeof error === 'object' && 'code' in error) {
    const code = (error as { code?: unknown }).code;
    if (typeof code === 'string' && MESSAGES[code]) return MESSAGES[code];
  }
  return FALLBACK;
}
