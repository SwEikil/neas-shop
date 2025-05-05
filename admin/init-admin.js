// Ініціалізація тестового адміністратора
document.addEventListener('DOMContentLoaded', () => {
    // Створюємо тестового адміністратора, якщо його ще немає
    const adminUser = {
        email: 'admin@neas.no',
        isAdmin: true,
        name: 'Admin User'
    };
    
    UserManager.setCurrentUser(adminUser);
    console.log('Test admin user initialized');
}); 