// Firebase configuration
const firebaseConfig = {
    apiKey: "AIzaSyCH4GmUe1lNR_RD4HxGY8K3e9Nv91EsOI0",
    authDomain: "neas-46a46.firebaseapp.com",
    projectId: "neas-46a46",
    storageBucket: "neas-46a46.firebasestorage.app",
    messagingSenderId: "199184712416",
    appId: "1:199184712416:web:47633c6a74ea57e3884685",
    measurementId: "G-BQ2YLVKE2E"
};

// Initialize Firebase
firebase.initializeApp(firebaseConfig);
firebase.analytics();

// Get auth instance
const auth = firebase.auth();

// Email authentication
function signInWithEmail(email, password) {
    return auth.signInWithEmailAndPassword(email, password);
}

function createUserWithEmail(email, password) {
    return auth.createUserWithEmailAndPassword(email, password);
}

// Phone authentication
function sendPhoneVerificationCode(phoneNumber) {
    const appVerifier = new firebase.auth.RecaptchaVerifier('recaptcha-container');
    return auth.signInWithPhoneNumber(phoneNumber, appVerifier);
}

function verifyPhoneCode(confirmationResult, code) {
    return confirmationResult.confirm(code);
}

// Handle auth state changes
auth.onAuthStateChanged((user) => {
    if (user) {
        // User is signed in
        window.location.href = '/dashboard.html'; // Redirect to dashboard
    }
});

// Error handling
function handleAuthError(error) {
    let errorMessage = 'En feil oppstod under innlogging. Vennligst prøv igjen.';
    
    switch (error.code) {
        case 'auth/invalid-email':
            errorMessage = 'Ugyldig e-postadresse.';
            break;
        case 'auth/user-disabled':
            errorMessage = 'Denne kontoen er deaktivert.';
            break;
        case 'auth/user-not-found':
            errorMessage = 'Ingen konto funnet med denne e-postadressen.';
            break;
        case 'auth/wrong-password':
            errorMessage = 'Feil passord.';
            break;
        case 'auth/too-many-requests':
            errorMessage = 'For mange mislykkede innloggingsforsøk. Vennligst prøv igjen senere.';
            break;
        case 'auth/invalid-verification-code':
            errorMessage = 'Ugyldig verifiseringskode.';
            break;
        case 'auth/invalid-phone-number':
            errorMessage = 'Ugyldig telefonnummer.';
            break;
        case 'auth/email-already-in-use':
            errorMessage = 'Denne e-postadressen er allerede i bruk.';
            break;
        case 'auth/weak-password':
            errorMessage = 'Passordet er for svakt. Vennligst bruk et sterkere passord.';
            break;
    }
    
    return errorMessage;
} 