import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyDMPIaAIA2dVBqSm09t_GaIQOaQkbljvrw",
  authDomain: "printtech-123.firebaseapp.com",
  projectId: "printtech-123",
  storageBucket: "printtech-123.firebasestorage.app",
  messagingSenderId: "161016162347",
  appId: "1:161016162347:web:e24ab21107ac3db232226e",
  measurementId: "G-W1E544E272"
};

const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app);
