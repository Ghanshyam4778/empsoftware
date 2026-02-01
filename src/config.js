import { initializeApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";
import { getStorage } from "firebase/storage";
import { getAuth } from "firebase/auth";

// Your Firebase configuration
const firebaseConfig = {
  apiKey: "AIzaSyDS6Z-iSjKATAV799JO3-hSAOSyaU01siI",
  authDomain: "emp--managment.firebaseapp.com",
  projectId: "emp--managment",
  storageBucket: "emp--managment.firebasestorage.app",
  messagingSenderId: "433783811881",
  appId: "1:433783811881:web:8ee10f114ba17253729138",
  measurementId: "G-1Z8M2P8DTD"
};


// Initialize Firebase
const app = initializeApp(firebaseConfig);

// Initialize services
const db = getFirestore(app);
const storage = getStorage(app);
const auth = getAuth(app);

export { db, storage, auth };