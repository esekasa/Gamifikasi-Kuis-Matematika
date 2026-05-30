// Import the functions you need from the SDKs you need
import { initializeApp } from "firebase/app";
import { getAnalytics } from "firebase/analytics";
// TODO: Add SDKs for Firebase products that you want to use
// https://firebase.google.com/docs/web/setup#available-libraries

// Your web app's Firebase configuration
// For Firebase JS SDK v7.20.0 and later, measurementId is optional
const firebaseConfig = {
  apiKey: "AIzaSyCpUocNCkKmrQfAssVSxJ8QjbZDSwrE2kE",
  authDomain: "gamifikasi-v2.firebaseapp.com",
  projectId: "gamifikasi-v2",
  storageBucket: "gamifikasi-v2.firebasestorage.app",
  messagingSenderId: "891309637939",
  appId: "1:891309637939:web:a585287bf5b2dd963efe46",
  measurementId: "G-8X74SH3DPG"
};

import { getFirestore } from "firebase/firestore";

// Initialize Firebase
export const app = initializeApp(firebaseConfig);
export const analytics = getAnalytics(app);
export const db = getFirestore(app);