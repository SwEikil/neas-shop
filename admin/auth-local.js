// UserManager для локальної автентифікації
class UserManager {
    static STORAGE_KEY = 'neas_current_user';

    static getCurrentUser() {
        const userData = localStorage.getItem(this.STORAGE_KEY);
        return userData ? JSON.parse(userData) : null;
    }

    static setCurrentUser(user) {
        localStorage.setItem(this.STORAGE_KEY, JSON.stringify(user));
    }

    static clearCurrentUser() {
        localStorage.removeItem(this.STORAGE_KEY);
    }

    static isAuthenticated() {
        return !!this.getCurrentUser();
    }

    static isAdmin() {
        const user = this.getCurrentUser();
        return user && user.isAdmin;
    }
}

// Перевірка автентифікації при завантаженні сторінки
document.addEventListener('DOMContentLoaded', () => {
    const currentUser = UserManager.getCurrentUser();
    
    // Якщо користувач не автентифікований або не адмін, перенаправляємо на головну
    if (!currentUser || !currentUser.isAdmin) {
        window.location.href = '../index.html';
        return;
    }

    // Додаємо обробник для кнопки виходу
    const logoutBtn = document.getElementById('logoutBtn');
    if (logoutBtn) {
        logoutBtn.addEventListener('click', () => {
            UserManager.clearCurrentUser();
            window.location.href = '../index.html';
        });
    }
}); 