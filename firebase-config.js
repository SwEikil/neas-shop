// Firebase configuration
const firebaseConfig = {
    apiKey: "AIzaSyCH4GmUe1lNR_RD4HxGY8K3e9Nv91EsOI0",
    authDomain: "neas-46a46.firebaseapp.com",
    projectId: "neas-46a46",
    storageBucket: "neas-46a46.firebasestorage.app",
    messagingSenderId: "199184712416",
    appId: "1:199184712416:web:3d9979c514685b4f884685",
    measurementId: "G-S41TGV2SFR"
};

// Initialize Firebase
firebase.initializeApp(firebaseConfig);

// Initialize services
const db = firebase.firestore();
const auth = firebase.auth();
const storage = firebase.storage();

// Make services available globally
window.db = db;
window.auth = auth;
window.storage = storage; 