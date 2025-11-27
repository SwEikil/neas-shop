document.addEventListener('DOMContentLoaded', () => {
    const loginForm = document.getElementById('login-form');
    const errorMessage = document.getElementById('errorMessage');
    const emailTab = document.getElementById('email-tab');
    const mobileTab = document.getElementById('mobile-tab');
    const tabButtons = document.querySelectorAll('.tab-btn');

    // Tab switching logic
    tabButtons.forEach(button => {
        button.addEventListener('click', () => {
            const tabName = button.getAttribute('data-tab');
            
            // Update active state of buttons
            tabButtons.forEach(btn => btn.classList.remove('active'));
            button.classList.add('active');
            
            // Show/hide appropriate tab content
            if (tabName === 'email') {
                emailTab.style.display = 'block';
                mobileTab.style.display = 'none';
            } else {
                emailTab.style.display = 'none';
                mobileTab.style.display = 'block';
            }
        });
    });

    // Handle email login form submission
    loginForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        
        // Clear any previous error messages
        errorMessage.textContent = '';
        errorMessage.style.display = 'none';

        const email = document.getElementById('email').value.trim();
        const password = document.getElementById('password').value;

        if (!email || !password) {
            errorMessage.textContent = 'Vennligst fyll ut alle felt.';
            errorMessage.style.display = 'block';
            return;
        }

        try {
            // Ensure storage is initialized
            if (typeof initializeStorage === 'function') {
                initializeStorage();
            }
            
            // Attempt to log in using UserManager from auth-local.js
            const loginSuccess = UserManager.login(email, password);
            
            if (loginSuccess) {
                // If successful, redirect to the main page
                window.location.href = '../maine.html';
            } else {
                // If login failed, show error message
                errorMessage.textContent = 'Feil e-post eller passord. Vennligst prøv igjen.';
                errorMessage.style.display = 'block';
            }
        } catch (error) {
            // Handle any unexpected errors
            console.error('Login error:', error);
            errorMessage.textContent = 'Det oppstod en feil under innlogging. Prøv igjen.';
            errorMessage.style.display = 'block';
        }
    });

    // Handle mobile form submission (if implemented)
    const mobileForm = document.getElementById('mobile-form');
    if (mobileForm) {
        mobileForm.addEventListener('submit', (e) => {
            e.preventDefault();
            // Mobile login logic can be implemented here
            alert('Mobil innlogging er ikke tilgjengelig ennå.');
        });
    }
}); 