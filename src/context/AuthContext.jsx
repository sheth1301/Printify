import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { 
  signInWithEmailAndPassword, 
  createUserWithEmailAndPassword, 
  signOut, 
  onAuthStateChanged,
  updateProfile as updateFirebaseAuthProfile,
  GoogleAuthProvider,
  signInWithPopup
} from "firebase/auth";
import { doc, getDoc, setDoc, updateDoc } from "firebase/firestore";
import { auth, db } from "../config/firebase";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState("");
  const [authReady, setAuthReady] = useState(false);

  useEffect(() => {
    if (!auth) {
      setAuthReady(true);
      return;
    }

    try {
      const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
        if (firebaseUser) {
          const token = await firebaseUser.getIdToken();
          setToken(token);
          
          if (db) {
            try {
              const userDocRef = doc(db, "users", firebaseUser.uid);
              const userDoc = await getDoc(userDocRef);
              
              if (userDoc.exists()) {
                setUser({ ...userDoc.data(), uid: firebaseUser.uid });
              } else {
                const basicProfile = {
                  name: firebaseUser.displayName || "User",
                  email: firebaseUser.email,
                  role: "user"
                };
                await setDoc(userDocRef, basicProfile);
                setUser({ ...basicProfile, uid: firebaseUser.uid });
              }
            } catch (err) {
              console.warn("Firestore user profile fetch notice:", err.message);
              setUser({ uid: firebaseUser.uid, email: firebaseUser.email, role: "user" });
            }
          } else {
            setUser({ uid: firebaseUser.uid, email: firebaseUser.email, role: "user" });
          }
        } else {
          setUser(null);
          setToken("");
        }
        setAuthReady(true);
      }, (error) => {
        console.warn("Auth state change error:", error.message);
        setAuthReady(true);
      });

      return () => unsubscribe();
    } catch (err) {
      console.warn("Auth setup notice:", err.message);
      setAuthReady(true);
    }
  }, []);

  const login = useCallback(async ({ email, password }) => {
    if (!auth) throw new Error("Firebase Auth is not initialized. Please add REACT_APP_FIREBASE_API_KEY to your .env file.");
    const userCredential = await signInWithEmailAndPassword(auth, email, password);
    let profile = { uid: userCredential.user.uid, role: "user", email: userCredential.user.email };
    if (db) {
      try {
        const userDocRef = doc(db, "users", userCredential.user.uid);
        const userDoc = await getDoc(userDocRef);
        if (userDoc.exists()) {
          profile = { ...userDoc.data(), uid: userCredential.user.uid };
        }
      } catch (err) {
        console.warn("Firestore fetch error on login:", err.message);
      }
    }
    setUser(profile);
    return profile;
  }, []);

  const loginWithGoogle = useCallback(async (role = "user") => {
    if (!auth) throw new Error("Firebase Auth is not initialized. Please add REACT_APP_FIREBASE_API_KEY to your .env file.");
    const provider = new GoogleAuthProvider();
    const userCredential = await signInWithPopup(auth, provider);
    let profile = {
      uid: userCredential.user.uid,
      name: userCredential.user.displayName || "User",
      email: userCredential.user.email,
      role: role
    };
    if (db) {
      try {
        const userDocRef = doc(db, "users", userCredential.user.uid);
        const userDoc = await getDoc(userDocRef);
        if (userDoc.exists()) {
          profile = { ...userDoc.data(), uid: userCredential.user.uid };
        } else {
          await setDoc(userDocRef, profile);
        }
      } catch (err) {
        console.warn("Firestore google login notice:", err.message);
      }
    }
    setUser(profile);
    return profile;
  }, []);

  const register = useCallback(async (payload) => {
    if (!auth) throw new Error("Firebase Auth is not initialized. Please add REACT_APP_FIREBASE_API_KEY to your .env file.");
    const { email, password, name, phone = "", role = "user", birthday = "", gender = "", state = "", city = "", locality = "", shopName = "" } = payload;
    const userCredential = await createUserWithEmailAndPassword(auth, email, password);
    const firebaseUser = userCredential.user;
    
    try {
      await updateFirebaseAuthProfile(firebaseUser, { displayName: name });
    } catch (e) {
      // Non-fatal profile name update
    }

    const userProfile = {
      name,
      email,
      phone,
      role,
      ...(role === "user" ? { birthday, gender, state, city, locality } : { shopName })
    };

    if (db) {
      try {
        await setDoc(doc(db, "users", firebaseUser.uid), userProfile);
      } catch (err) {
        console.warn("Firestore profile save error:", err.message);
      }
    }
    
    const profile = { ...userProfile, uid: firebaseUser.uid };
    setUser(profile);
    return profile;
  }, []);

  const updateProfile = useCallback(async (payload) => {
    if (!user) return;
    if (db) {
      try {
        const userDocRef = doc(db, "users", user.uid);
        await updateDoc(userDocRef, payload);
      } catch (err) {
        console.warn("Firestore profile update error:", err.message);
      }
    }
    setUser(prev => ({ ...prev, ...payload }));
  }, [user]);

  const logout = useCallback(async () => {
    if (auth) {
      await signOut(auth);
    }
    setUser(null);
    setToken("");
  }, []);

  const refreshProfile = useCallback(async () => {
    if (!auth?.currentUser) return null;
    if (db) {
      try {
        const userDocRef = doc(db, "users", auth.currentUser.uid);
        const userDoc = await getDoc(userDocRef);
        if (userDoc.exists()) {
          const profile = { ...userDoc.data(), uid: auth.currentUser.uid };
          setUser(profile);
          return profile;
        }
      } catch (err) {
        console.warn("Refresh profile error:", err.message);
      }
    }
    return null;
  }, []);

  const value = useMemo(() => ({
    authReady,
    isAuthenticated: Boolean(user),
    token,
    user,
    login,
    loginWithGoogle,
    logout,
    refreshProfile,
    register,
    updateProfile,
  }), [authReady, user, token, login, loginWithGoogle, logout, refreshProfile, register, updateProfile]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error("useAuth must be used within AuthProvider");
  }

  return context;
}
