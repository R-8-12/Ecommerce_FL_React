import { initializeApp } from "firebase/app";
import { getAuth, GoogleAuthProvider } from "firebase/auth";
import { getFirestore, connectFirestoreEmulator } from "firebase/firestore";
import { getStorage } from "firebase/storage";

const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID,
  measurementId: import.meta.env.VITE_FIREBASE_MEASUREMENT_ID,
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const provider = new GoogleAuthProvider();

// Configure Google Auth Provider for better COOP compatibility
provider.setCustomParameters({
  prompt: 'select_account'
});

// Add scopes for user info
provider.addScope('email');
provider.addScope('profile');

const db = getFirestore(app);
const storage = getStorage(app);

// Toggle emulator in development
if (import.meta.env.VITE_USE_FIREBASE_EMULATOR === "1") {
  connectFirestoreEmulator(db, "localhost", 8085);
  console.log("🔥 Using Firestore Emulator");
} else {
  console.log("☁️ Using Firestore Cloud");
}

export { auth, provider, db, storage };   
