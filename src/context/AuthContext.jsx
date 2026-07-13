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
    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      if (firebaseUser) {
        const token = await firebaseUser.getIdToken();
        setToken(token);
        
        // Fetch user profile from Firestore
        const userDocRef = doc(db, "users", firebaseUser.uid);
        const userDoc = await getDoc(userDocRef);
        
        if (userDoc.exists()) {
          setUser({ ...userDoc.data(), uid: firebaseUser.uid });
        } else {
          // If no doc exists (e.g. newly created via Google Auth just now), we create a basic one
          const basicProfile = {
            name: firebaseUser.displayName || "User",
            email: firebaseUser.email,
            role: "user"
          };
          await setDoc(userDocRef, basicProfile);
          setUser({ ...basicProfile, uid: firebaseUser.uid });
        }
      } else {
        setUser(null);
        setToken("");
      }
      setAuthReady(true);
    });

    return () => unsubscribe();
  }, []);

  const login = useCallback(async ({ email, password }) => {
    const userCredential = await signInWithEmailAndPassword(auth, email, password);
    const userDocRef = doc(db, "users", userCredential.user.uid);
    const userDoc = await getDoc(userDocRef);
    const profile = userDoc.exists() ? { ...userDoc.data(), uid: userCredential.user.uid } : { uid: userCredential.user.uid, role: "user" };
    setUser(profile);
    return profile;
  }, []);

  const loginWithGoogle = useCallback(async (role = "user") => {
    const provider = new GoogleAuthProvider();
    const userCredential = await signInWithPopup(auth, provider);
    const userDocRef = doc(db, "users", userCredential.user.uid);
    const userDoc = await getDoc(userDocRef);
    
    let profile;
    if (userDoc.exists()) {
      profile = { ...userDoc.data(), uid: userCredential.user.uid };
    } else {
      profile = {
        name: userCredential.user.displayName || "User",
        email: userCredential.user.email,
        role: role
      };
      await setDoc(userDocRef, profile);
      profile.uid = userCredential.user.uid;
    }
    setUser(profile);
    return profile;
  }, []);

  const register = useCallback(async (payload) => {
    const { email, password, name, phone = "", role = "user", birthday = "", gender = "", state = "", city = "", locality = "", shopName = "" } = payload;
    const userCredential = await createUserWithEmailAndPassword(auth, email, password);
    const firebaseUser = userCredential.user;
    
    await updateFirebaseAuthProfile(firebaseUser, { displayName: name });

    const userProfile = {
      name,
      email,
      phone,
      role,
      ...(role === "user" ? { birthday, gender, state, city, locality } : { shopName })
    };

    await setDoc(doc(db, "users", firebaseUser.uid), userProfile);
    
    const profile = { ...userProfile, uid: firebaseUser.uid };
    setUser(profile);
    return profile;
  }, []);

  const updateProfile = useCallback(async (payload) => {
    if (!user) return;
    const userDocRef = doc(db, "users", user.uid);
    await updateDoc(userDocRef, payload);
    setUser(prev => ({ ...prev, ...payload }));
  }, [user]);

  const logout = useCallback(async () => {
    await signOut(auth);
  }, []);

  const refreshProfile = useCallback(async () => {
    if (!auth.currentUser) return;
    const userDocRef = doc(db, "users", auth.currentUser.uid);
    const userDoc = await getDoc(userDocRef);
    if (userDoc.exists()) {
      const profile = { ...userDoc.data(), uid: auth.currentUser.uid };
      setUser(profile);
      return profile;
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
