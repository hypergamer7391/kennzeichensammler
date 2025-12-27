// Import the functions you need from the SDKs you need
import { initializeApp } from "firebase/app";
import { getAnalytics } from "firebase/analytics";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";
// TODO: Add SDKs for Firebase products that you want to use
// https://firebase.google.com/docs/web/setup#available-libraries

// Your web app's Firebase configuration
// For Firebase JS SDK v7.20.0 and later, measurementId is optional
const firebaseConfig = {
  apiKey: "AIzaSyAiquiwu8XKTB9Zo5kTSTf-aKSnaLvbS_E",
  authDomain: "kennzeichensammler-99d64.firebaseapp.com",
  projectId: "kennzeichensammler-99d64",
  storageBucket: "kennzeichensammler-99d64.firebasestorage.app",
  messagingSenderId: "892768106862",
  appId: "1:892768106862:web:11d9469a8652d7d908297f",
  measurementId: "G-E9PXRTEXLB"
};


// Initialize Firebase
// Initialize Firebase
const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);

export { auth, db };