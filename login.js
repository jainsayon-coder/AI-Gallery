import { signInWithGoogle } from "./auth.js";

/**
 * Handle Google authentication click.
 * Updates state or forwards user.
 */
export async function handleGoogleLoginClick(onSuccess, onError) {
  try {
    const user = await signInWithGoogle();
    if (onSuccess) {
      onSuccess(user);
    }
  } catch (error) {
    if (onError) {
      onError(error);
    }
  }
}
