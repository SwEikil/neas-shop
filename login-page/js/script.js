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
sendCodeBtn.addEventListener('click', async () => {
    const email = emailInput.value.trim();
    if (!email) {
        alert('Vennligst skriv inn din e-postadresse');
        return;
    }
    
    try {
        await sendEmailVerificationCode(email);
        document.querySelector('.verification-code').style.display = 'block';
        sendCodeBtn.style.display = 'none';
        loginBtn.style.display = 'block';
    } catch (error) {
        alert(handleAuthError(error));
    }
});

// Mobile Verification Process
sendMobileCodeBtn.addEventListener('click', async () => {
    const phoneNumber = '+47' + phoneInput.value.trim();
    if (!phoneNumber) {
        alert('Vennligst skriv inn ditt telefonnummer');
        return;
    }
    
    try {
        confirmationResult = await sendPhoneVerificationCode(phoneNumber);
        document.querySelector('#mobile-tab .verification-code').style.display = 'block';
        sendMobileCodeBtn.style.display = 'none';
        mobileLoginBtn.style.display = 'block';
    } catch (error) {
        alert(handleAuthError(error));
    }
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

document.addEventListener('DOMContentLoaded', function() {
    // Tab switching functionality
    const tabButtons = document.querySelectorAll('.tab-btn');
    const tabContents = document.querySelectorAll('.tab-content');
    
    tabButtons.forEach(button => {
        button.addEventListener('click', () => {
            const tabId = button.getAttribute('data-tab');
            
            // Update active tab button
            tabButtons.forEach(btn => btn.classList.remove('active'));
            button.classList.add('active');
            
            // Show corresponding tab content
            tabContents.forEach(content => {
                content.style.display = content.id === `${tabId}-tab` ? 'block' : 'none';
            });
        });
    });
    
    // Email login form
    const emailForm = document.getElementById('login-form');
    const emailInput = document.getElementById('email');
    const passwordInput = document.getElementById('password');
    const loginBtn = document.getElementById('login-btn');
    
    // Phone login form
    const phoneForm = document.getElementById('mobile-form');
    const phoneInput = document.getElementById('phone');
    const mobileCodeInput = document.getElementById('mobile-code');
    const sendMobileCodeBtn = document.getElementById('send-mobile-code-btn');
    const mobileLoginBtn = document.getElementById('mobile-login-btn');
    
    // Add reCAPTCHA container for phone verification
    const recaptchaContainer = document.createElement('div');
    recaptchaContainer.id = 'recaptcha-container';
    recaptchaContainer.style.display = 'none';
    document.querySelector('.login-box').appendChild(recaptchaContainer);
    
    // Email login form submission
    emailForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        
        const email = emailInput.value.trim();
        const password = passwordInput.value.trim();
        
        if (!email || !password) {
            alert('Vennligst fyll ut alle felt');
            return;
        }
        
        try {
            await signInWithEmail(email, password);
            // Firebase will handle the redirect through onAuthStateChanged
        } catch (error) {
            alert(handleAuthError(error));
        }
    });
    
    // Phone verification
    let confirmationResult = null;
    
    sendMobileCodeBtn.addEventListener('click', async () => {
        const phoneNumber = '+47' + phoneInput.value.trim();
        if (!phoneNumber) {
            alert('Vennligst skriv inn ditt telefonnummer');
            return;
        }
        
        try {
            confirmationResult = await sendPhoneVerificationCode(phoneNumber);
            document.querySelector('#mobile-tab .verification-code').style.display = 'block';
            sendMobileCodeBtn.style.display = 'none';
            mobileLoginBtn.style.display = 'block';
        } catch (error) {
            alert(handleAuthError(error));
        }
    });
    
    mobileLoginBtn.addEventListener('click', async () => {
        const code = mobileCodeInput.value.trim();
        
        if (!code) {
            alert('Vennligst skriv inn verifiseringskoden');
            return;
        }
        
        try {
            await verifyPhoneCode(confirmationResult, code);
            // Firebase will handle the redirect through onAuthStateChanged
        } catch (error) {
            alert(handleAuthError(error));
        }
    });
});
