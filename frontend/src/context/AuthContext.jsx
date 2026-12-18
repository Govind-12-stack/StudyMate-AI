import { createContext, useContext, useEffect, useState } from 'react';
import { onAuthStateChanged, signInWithEmailAndPassword, createUserWithEmailAndPassword, signInWithPopup, signOut, sendPasswordResetEmail } from 'firebase/auth';
import { auth, googleProvider, firebaseConfigured } from '../services/firebase';
const Ctx = createContext(null);
export function AuthProvider({ children }) {
  const [user,setUser]=useState(null), [loading,setLoading]=useState(true);
  useEffect(()=> {
    if (!auth) { setLoading(false); return; }
    return onAuthStateChanged(auth,u=>{setUser(u);setLoading(false);});
  },[]);
  const unavailable=()=>{throw new Error('Firebase is not configured. Add frontend/.env values and restart Vite.');};
  const value = {
    user, loading, firebaseConfigured,
    login:(email,password)=>auth ? signInWithEmailAndPassword(auth,email,password) : unavailable(),
    register:(email,password)=>auth ? createUserWithEmailAndPassword(auth,email,password) : unavailable(),
    google:()=>auth ? signInWithPopup(auth,googleProvider) : unavailable(),
    logout:()=>auth ? signOut(auth) : Promise.resolve(),
    reset:(email)=>auth ? sendPasswordResetEmail(auth,email) : unavailable()
  };
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}
export const useAuth=()=>useContext(Ctx);
