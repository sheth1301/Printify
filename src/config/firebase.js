import { initializeApp, getApps } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
  apiKey: process.env.REACT_APP_FIREBASE_API_KEY || "",
  authDomain: process.env.REACT_APP_FIREBASE_AUTH_DOMAIN || "printify-8c9f3.firebaseapp.com",
  projectId: process.env.REACT_APP_FIREBASE_PROJECT_ID || "printify-8c9f3",
  storageBucket: process.env.REACT_APP_FIREBASE_STORAGE_BUCKET || "printify-8c9f3.appspot.com",
  messagingSenderId: process.env.REACT_APP_FIREBASE_MESSAGING_SENDER_ID || "",
  appId: process.env.REACT_APP_FIREBASE_APP_ID || "",
  measurementId: process.env.REACT_APP_FIREBASE_MEASUREMENT_ID || ""
};

let app = null;
let authInstance = null;
let dbInstance = null;

try {
  if (firebaseConfig.apiKey) {
    app = getApps().length === 0 ? initializeApp(firebaseConfig) : getApps()[0];
    authInstance = getAuth(app);
    dbInstance = getFirestore(app);
  } else {
    console.warn("⚠️ [Firebase Notice]: REACT_APP_FIREBASE_API_KEY is not set in root .env. Add your web API key to enable live authentication.");
  }
} catch (error) {
  console.warn("⚠️ Firebase Initialization notice:", error.message);
}

export const auth = authInstance;
export const db = dbInstance;
