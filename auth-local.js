// Local storage keys
const STORAGE_KEYS = {
    USERS: 'neas_users',
    CURRENT_USER: 'neas_current_user'
};

// Default users
const DEFAULT_USERS = [
    {
        id: '1',
        email: 'admin@neas.no',
        password: 'admin123',
        name: 'Admin',
        role: 'admin',
        isAdmin: true
    },
    {
        id: '2',
        email: 'test@gmail.com',
        password: 'test123',
        name: 'Test User',
        role: 'user',
        isAdmin: false
    }
];

// Initialize local storage with default users if not exists
function initializeStorage() {
    const users = localStorage.getItem(STORAGE_KEYS.USERS);
    if (!users) {
        localStorage.setItem(STORAGE_KEYS.USERS, JSON.stringify(DEFAULT_USERS));
    }
}

// User management functions
const UserManager = {
    // Get all users
    getUsers() {
        const users = localStorage.getItem(STORAGE_KEYS.USERS);
        return users ? JSON.parse(users) : [];
    },

    // Get current user
    getCurrentUser() {
        const user = localStorage.getItem(STORAGE_KEYS.CURRENT_USER);
        return user ? JSON.parse(user) : null;
    },

    // Login user
    login(email, password) {
        const users = this.getUsers();
        const user = users.find(u => u.email === email && u.password === password);
        
        if (user) {
            // Store complete user data (except password)
            const { password: _, ...safeUser } = user;
            localStorage.setItem(STORAGE_KEYS.CURRENT_USER, JSON.stringify(safeUser));
            return true;
        }
        return false;
    },

    // Logout user
    logout() {
        localStorage.removeItem(STORAGE_KEYS.CURRENT_USER);
        window.location.href = 'index.html';
    },

    // Register new user
    register(userData) {
        const users = this.getUsers();
        
        // Check if email already exists
        if (users.some(u => u.email === userData.email)) {
            return false;
        }

        // Create new user with explicit admin status
        const newUser = {
            id: Date.now().toString(),
            ...userData,
            isAdmin: false, // Explicitly set to false for new users
            role: 'user'
        };

        users.push(newUser);
        localStorage.setItem(STORAGE_KEYS.USERS, JSON.stringify(users));
        return true;
    },

    // Check if user is admin
    isAdmin() {
        const currentUser = this.getCurrentUser();
        return currentUser ? currentUser.isAdmin === true : false;
    }
};

// Initialize storage when script loads
initializeStorage();

// Update UI based on auth state
function updateUI() {
    const currentUser = UserManager.getCurrentUser();
    const authLink = document.getElementById('authLink');
    const authLinkText = document.getElementById('authLinkText');
    const adminMenuItem = document.querySelector('.admin-item');

    if (currentUser) {
        // User is logged in
        if (authLink && authLinkText) {
            // Універсальний шлях до кабінету
            let cabinetHref = 'cabinet/cabinet.html';
            const path = window.location.pathname;
            if (path.includes('/mobiler/')) {
                cabinetHref = '../cabinet/cabinet.html';
            } else if (path.includes('/admin/')) {
                cabinetHref = '../cabinet/cabinet.html';
            } else if (path.includes('/Handlekurv/')) {
                cabinetHref = '../cabinet/cabinet.html';
            } else if (path.includes('/some-other-folder/')) {
                cabinetHref = '../../cabinet/cabinet.html'; // додайте інші умови за потреби
            }
            authLink.href = cabinetHref;
            authLinkText.textContent = 'Min profil';
        }

        // Show admin menu only if user is admin
        if (adminMenuItem) {
            adminMenuItem.style.display = currentUser.isAdmin === true ? 'flex' : 'none';
        }
    } else {
        // User is logged out
        if (authLink && authLinkText) {
            authLink.href = '/login-page/login.html';
            authLinkText.textContent = 'Logg inn';
        }

        // Hide admin menu when logged out
        if (adminMenuItem) {
            adminMenuItem.style.display = 'none';
        }
    }
}

// Check if current page is admin panel
function isAdminPage() {
    return window.location.pathname.includes('admin.html');
}

// Redirect if not admin
function checkAdminAccess() {
    if (isAdminPage()) {
        const currentUser = UserManager.getCurrentUser();
        if (!currentUser || !currentUser.isAdmin) {
            window.location.href = 'index.html';
        }
    }
}

// Set up auth state observer
function setupAuthStateObserver() {
    // Initial UI update and admin check
    updateUI();
    checkAdminAccess();

    // Set up an interval to check for auth state changes
    setInterval(() => {
        updateUI();
        checkAdminAccess();
    }, 1000);
}

// Initialize when DOM is ready
document.addEventListener('DOMContentLoaded', setupAuthStateObserver); 