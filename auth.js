import { signInWithPopup, signOut } from "firebase/auth";
import { doc, getDoc, setDoc, updateDoc, serverTimestamp, getDocFromServer } from "firebase/firestore";
import { auth, db, googleProvider } from "./firebase-config.js";

export const OperationType = {
  CREATE: 'create',
  UPDATE: 'update',
  DELETE: 'delete',
  LIST: 'list',
  GET: 'get',
  WRITE: 'write',
};

// Error handler specified by firebase-integration instructions
export function handleFirestoreError(error, operationType, path) {
  const errInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid || null,
      email: auth.currentUser?.email || null,
      emailVerified: auth.currentUser?.emailVerified || null,
      isAnonymous: auth.currentUser?.isAnonymous || null,
      tenantId: auth.currentUser?.tenantId || null,
      providerInfo: auth.currentUser?.providerData?.map(provider => ({
        providerId: provider.providerId,
        email: provider.email,
      })) || []
    },
    operationType,
    path
  };
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

// Connection check on boot
export async function testConnection() {
  try {
    await getDocFromServer(doc(db, 'test', 'connection'));
    console.log("Firestore connection test complete.");
  } catch (error) {
    if (error instanceof Error && error.message.includes('the client is offline')) {
      console.warn("Firebase client reports as offline. Check configuration or connection settings.");
    }
  }
}

/**
 * Saves a new user profile or updates the last login time in Firestore Database
 * @param {import("firebase/auth").User} user 
 */
export async function saveOrUpdateUserInFirestore(user) {
  const userPath = `users/${user.uid}`;
  const userDocRef = doc(db, "users", user.uid);
  
  try {
    // Check if user already exists in Firestore
    const userSnap = await getDoc(userDocRef);
    
    if (userSnap.exists()) {
      // User exists, only update Last Login Time
      console.log("User exists in Firestore database. Updating last login time.");
      await updateDoc(userDocRef, {
        lastLoginAt: serverTimestamp()
      });
      console.log("Last login time updated successfully in Firestore.");
    } else {
      // User does not exist, create profile with requested fields:
      // User UID, Display Name, Email Address, Profile Photo URL, Account Creation Time, Last Login Time
      console.log("New user registered. Storing user profile details in Firestore.");
      await setDoc(userDocRef, {
        uid: user.uid,
        displayName: user.displayName || "Divine Guest",
        email: user.email,
        photoURL: user.photoURL || "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=120&h=120&q=80",
        createdAt: serverTimestamp(),
        lastLoginAt: serverTimestamp()
      });
      console.log("User profile stored successfully in Firestore.");
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, userPath);
  }
}

/**
 * Signs in user with Google Auth and handles database profile registration/updates.
 */
export async function signInWithGoogle() {
  try {
    const result = await signInWithPopup(auth, googleProvider);
    const user = result.user;
    await saveOrUpdateUserInFirestore(user);
    return user;
  } catch (error) {
    console.error("Google Authentication error:", error);
    throw error;
  }
}

/**
 * Signs the user out from Firebase Session.
 */
export async function logoutUser() {
  try {
    await signOut(auth);
    console.log("User signed out from Firebase successfully.");
  } catch (error) {
    console.error("Logout Error:", error);
    throw error;
  }
}
