// Import Firebase
import { initializeApp } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-app.js";
import { getAuth, GoogleAuthProvider, signInWithPopup, signOut, onAuthStateChanged } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-auth.js";

// PERBAIKAN DI SINI: Saya menambahkan 'orderBy' dan 'limit'
import { getFirestore, doc, setDoc, getDoc, updateDoc, deleteDoc, collection, query, where, getDocs, addDoc, orderBy, limit, startAfter, onSnapshot, getCountFromServer } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-firestore.js";

// PASTE KONFIGURASI DARI FIREBASE CONSOLE DI SINI
const firebaseConfig = {
  apiKey: "AIzaSyBKx71UFYCbuloLrAMoZYH8bmDfF_v3yyU",
  authDomain: "bajubrosky.firebaseapp.com",
  projectId: "bajubrosky",
  storageBucket: "bajubrosky.firebasestorage.app",
  messagingSenderId: "815540942852",
  appId: "1:815540942852:web:ab007a6ded66188b60dd51",
  measurementId: "G-EG7C7R8F59"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);
const provider = new GoogleAuthProvider();

// PERBAIKAN DI SINI: Saya juga menambahkan export untuk 'orderBy' dan 'limit'
export { 
    auth, 
    db, 
    provider, 
    signInWithPopup, 
    signOut, 
    onAuthStateChanged, 
    doc, 
    setDoc, 
    getDoc, 
    updateDoc, 
    deleteDoc, 
    collection, 
    query, 
    where, 
    getDocs, 
    addDoc, 
    orderBy,  // <-- Ditambahkan
    limit,     // <-- Ditambahkan
    startAfter,
    onSnapshot,
    getCountFromServer
};
