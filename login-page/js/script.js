// DOM Elements
const tabBtns = document.querySelectorAll('.tab-btn');
const tabContents = document.querySelectorAll('.tab-content');
const sendCodeBtn = document.getElementById('send-code-btn');
const loginBtn = document.getElementById('login-btn');
const sendMobileCodeBtn = document.getElementById('send-mobile-code-btn');
const mobileLoginBtn = document.getElementById('mobile-login-btn');
const emailInput = document.getElementById('email');
const codeInput = document.getElementById('code');
const phoneInput = document.getElementById('phone');
const mobileCodeInput = document.getElementById('mobile-code');
const emailVerificationCode = document.querySelector('#email-tab .verification-code');
const mobileVerificationCode = document.querySelector('#mobile-tab .verification-code');

// Tab Switching Functionality
tabBtns.forEach(btn => {
    btn.addEventListener('click', () => {
        const tabId = btn.getAttribute('data-tab');
        const targetTab = document.getElementById(`${tabId}-tab`);
        
        // Remove active class from all buttons and add to current
        tabBtns.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        
        // Switch tab content
        tabContents.forEach(content => {
            content.classList.remove('active');
            content.style.display = 'none';
        });
        targetTab.style.display = 'block';
        targetTab.classList.add('active');
        
        // Reset forms
        resetForms();
    });
});

// Reset forms function
function resetForms() {
    document.getElementById('login-form').reset();
    document.getElementById('mobile-form').reset();
    
    // Hide verification code fields
    emailVerificationCode.style.display = 'none';
    mobileVerificationCode.style.display = 'none';
    
    // Show send code buttons
    sendCodeBtn.style.display = 'block';
    sendMobileCodeBtn.style.display = 'block';
    
    // Hide login buttons
    loginBtn.style.display = 'none';
    mobileLoginBtn.style.display = 'none';
}

// Email Verification Process
sendCodeBtn.addEventListener('click', () => {
    // Validate email
    if (!validateEmail(emailInput.value)) {
        alert('Vennligst skriv inn en gyldig e-postadresse');
        return;
    }
    
    // Simulate sending verification code
    simulateSendingCode(emailInput.value);
    
    // Show verification code field
    emailVerificationCode.style.display = 'block';
    
    // Hide send code button
    sendCodeBtn.style.display = 'none';
    
    // Show login button
    loginBtn.style.display = 'block';
});

// Mobile Verification Process
sendMobileCodeBtn.addEventListener('click', () => {
    // Validate phone number
    if (!validatePhone(phoneInput.value)) {
        alert('Vennligst skriv inn et gyldig mobilnummer');
        return;
    }
    
    // Simulate sending verification code
    simulateSendingCode(phoneInput.value);
    
    // Show verification code field
    mobileVerificationCode.style.display = 'block';
    
    // Hide send code button
    sendMobileCodeBtn.style.display = 'none';
    
    // Show login button
    mobileLoginBtn.style.display = 'block';
});

// Email Login Form Submission
document.getElementById('login-form').addEventListener('submit', (e) => {
    e.preventDefault();
    
    // Validate verification code
    if (!validateCode(codeInput.value)) {
        alert('Vennligst skriv inn en gyldig bekreftelseskode');
        return;
    }
    
    // Simulate successful login
    simulateLogin(emailInput.value, codeInput.value);
});

// Mobile Login Form Submission
document.getElementById('mobile-form').addEventListener('submit', (e) => {
    e.preventDefault();
    
    // Validate verification code
    if (!validateCode(mobileCodeInput.value)) {
        alert('Vennligst skriv inn en gyldig bekreftelseskode');
        return;
    }
    
    // Simulate successful login
    simulateLogin(phoneInput.value, mobileCodeInput.value);
});

// Validation Functions
function validateEmail(email) {
    const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return re.test(email);
}

function validatePhone(phone) {
    // Simple validation for demonstration
    return phone.length >= 8;
}

function validateCode(code) {
    // Simple validation for demonstration
    return code.length === 6 && !isNaN(code);
}

// Simulation Functions
function simulateSendingCode(identifier) {
    console.log(`Sender bekreftelseskode til: ${identifier}`);
    // In a real application, this would make an API call to send the code
    
    // For demonstration, we'll log the "sent" code to console
    const mockCode = '123456';
    console.log(`Simulert bekreftelseskode: ${mockCode}`);
}

function simulateLogin(identifier, code) {
    console.log(`Påloggingsforsøk med: ${identifier}, Kode: ${code}`);
    // In a real application, this would validate the code with an API
    
    // For demonstration, we'll simulate a successful login
    alert('Innlogging vellykket!');
    
    // In a real application, you would redirect to the dashboard or home page
    // window.location.href = '/dashboard';
}

// Initialize the page with the email tab active
window.addEventListener('DOMContentLoaded', () => {
    // Trigger click on the email tab button to initialize the page
    tabBtns[0].click();
});
