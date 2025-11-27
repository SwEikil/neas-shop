// Footer Scripts

document.addEventListener('DOMContentLoaded', function() {
    // Отримуємо посилання на кнопку входу в футері
    const loginBtn = document.querySelector('.login-btn');
    const loginBtnText = loginBtn.querySelector('span');
    const loginBtnImg = loginBtn.querySelector('img');

    // Перевіряємо наявність користувача в localStorage
    const user = JSON.parse(localStorage.getItem('neas_current_user'));

    if (user) {
        // Якщо користувач авторизований
        loginBtn.href = '#';
        loginBtnText.textContent = 'Logg ut';
        // Визначаємо шлях до іконки залежно від сторінки
        let logoutIcon = 'img/Logg-ut-white.svg';
        if (window.location.pathname.includes('/mobiler/') || window.location.pathname.includes('/Handlekurv/') || window.location.pathname.includes('/pc-datautstyr/')) {
            logoutIcon = '../img/Logg-ut-white.svg';
        }
        loginBtnImg.src = logoutIcon;
        loginBtnImg.style.filter = '';
        
        // Додаємо обробник для виходу
        loginBtn.addEventListener('click', function(e) {
            e.preventDefault();
            localStorage.removeItem('neas_current_user');
            window.location.reload();
        });
    } else {
        // Якщо користувач не авторизований
        // Визначаємо правильний шлях до login залежно від сторінки
        let loginPath = '/login-page/login.html';
        if (window.location.pathname.includes('/mobiler/') || window.location.pathname.includes('/Handlekurv/') || window.location.pathname.includes('/pc-datautstyr/')) {
            loginPath = '../login-page/login.html';
        }
        loginBtn.href = loginPath;
        loginBtnText.textContent = 'Logg inn';
        // Визначаємо шлях до іконки входу
        let loginIcon = 'img/log-in.svg';
        if (window.location.pathname.includes('/mobiler/') || window.location.pathname.includes('/Handlekurv/') || window.location.pathname.includes('/pc-datautstyr/')) {
            loginIcon = '../img/log-in.svg';
        }
        loginBtnImg.src = loginIcon;
        loginBtnImg.style.filter = 'invert(1)';
    }

    // Footer social media links hover effects
    const socialIcons = document.querySelectorAll('.social-icon');
    
    socialIcons.forEach(icon => {
        icon.addEventListener('mouseover', function() {
            this.style.transform = 'scale(1.1)';
            this.style.transition = 'transform 0.2s ease';
        });
        
        icon.addEventListener('mouseout', function() {
            this.style.transform = 'scale(1)';
        });
    });

    // Footer links hover effects
    const footerLinks = document.querySelectorAll('.footer-column a');
    
    footerLinks.forEach(link => {
        link.addEventListener('mouseover', function() {
            this.style.color = '#ffffff';
            this.style.transition = 'color 0.2s ease';
        });
        
        link.addEventListener('mouseout', function() {
            this.style.color = '#C4D7D2';
        });
    });
}); 