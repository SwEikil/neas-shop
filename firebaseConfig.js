// Import the functions you need from the SDKs you need
import { initializeApp } from "firebase/app";
import { getAnalytics } from "firebase/analytics";
// TODO: Add SDKs for Firebase products that you want to use
// https://firebase.google.com/docs/web/setup#available-libraries

// Your web app's Firebase configuration
// For Firebase JS SDK v7.20.0 and later, measurementId is optional
const firebaseConfig = {
  apiKey: "AIzaSyCH4GmUe1lNR_RD4HxGY8K3e9Nv91EsOI0",
  authDomain: "neas-46a46.firebaseapp.com",
  databaseURL: "https://neas-46a46-default-rtdb.europe-west1.firebasedatabase.app",
  projectId: "neas-46a46",
  storageBucket: "neas-46a46.firebasestorage.app",
  messagingSenderId: "199184712416",
  appId: "1:199184712416:web:3d9979c514685b4f884685",
  measurementId: "G-S41TGV2SFR"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const analytics = getAnalytics(app);

export { app, analytics };