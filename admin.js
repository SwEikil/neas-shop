// Constants for localStorage
const STORAGE_KEYS = {
    CATEGORIES: 'neas_categories',
    PRODUCTS: 'neas_products',
    ORDERS: 'neas_orders'
};

// Global variables
let productsGrid;
let categoriesList;
let ordersList;
let imagePreview;
let productForm;
let productFormContainer;
let categoryFormContainer;
let isAdminPanelInitialized = false;

// Check admin access
function checkAdminAccess() {
    const currentUser = UserManager.getCurrentUser();
    if (!currentUser || !currentUser.isAdmin) {
        window.location.href = 'index.html';
        return false;
    }
    return true;
}

// Initialize DOM elements
function initializeDOMElements() {
    if (!checkAdminAccess()) return;

    console.log('Initializing DOM elements...');
    productsGrid = document.querySelector('.products-grid');
    categoriesList = document.querySelector('.categories-list');
    ordersList = document.querySelector('.orders-list');
    imagePreview = document.querySelector('.image-preview');
    productForm = document.getElementById('productForm');
    productFormContainer = document.querySelector('.product-form-container');
    categoryFormContainer = document.querySelector('.category-form-container');
    
    console.log('DOM elements initialized:', {
        productsGrid: !!productsGrid,
        categoriesList: !!categoriesList,
        ordersList: !!ordersList,
        imagePreview: !!imagePreview,
        productForm: !!productForm,
        productFormContainer: !!productFormContainer,
        categoryFormContainer: !!categoryFormContainer
    });

    // Add navigation handlers
    document.querySelectorAll('.nav-btn').forEach(btn => {
        btn.addEventListener('click', (e) => {
            const targetSection = e.target.dataset.tab;
            console.log('Navigation clicked:', targetSection);
            switchSection(targetSection);
        });
    });

    // Add handlers for category edit and delete buttons
    if (categoriesList) {
        categoriesList.addEventListener('click', (e) => {
            if (e.target.classList.contains('edit-category-btn')) {
                handleCategoryEdit(e);
            } else if (e.target.classList.contains('delete-category-btn')) {
                handleCategoryDelete(e);
            }
        });
    }

    // Add handlers for add buttons
    const addProductBtn = document.querySelector('.add-product-btn');
    const addCategoryBtn = document.querySelector('.add-category-btn');
    const cancelBtns = document.querySelectorAll('.cancel-btn');

    if (addProductBtn) {
        addProductBtn.addEventListener('click', () => {
            console.log('Opening product form...');
            if (productForm) {
                productForm.reset();
                delete productForm.dataset.editId;
            }
            if (imagePreview) {
                imagePreview.innerHTML = '';
            }
            productFormContainer.style.display = 'block';
        });
    }

    if (addCategoryBtn) {
        addCategoryBtn.addEventListener('click', () => {
            console.log('Opening category form...');
            const categoryForm = document.getElementById('categoryForm');
            if (categoryForm) {
                categoryForm.reset();
                delete categoryForm.dataset.editId;
            }
            categoryFormContainer.style.display = 'block';
        });
    }

    // Add handlers for cancel buttons
    cancelBtns.forEach(btn => {
        btn.addEventListener('click', (e) => {
            const form = e.target.closest('form');
            if (form) {
                form.reset();
                const formContainer = form.closest('.product-form-container, .category-form-container');
                if (formContainer) {
                    formContainer.style.display = 'none';
                }
            }
        });
    });

    // Add form submit handlers
    const forms = document.querySelectorAll('form');
    forms.forEach(form => {
        if (form.id !== 'loginForm') { // Skip login form as it's handled elsewhere
            form.addEventListener('submit', (e) => handleFormSubmit(e, form.id));
        }
    });

    // Initial load
    loadCategories();
    loadProducts();
    loadOrders();
}

// Handle category edit
async function handleCategoryEdit(event) {
    const categoryItem = event.target.closest('.category-item');
    const categoryId = categoryItem.dataset.id;
    const categoryName = categoryItem.querySelector('.category-name').textContent;
    
    // Populate the form for editing
    const categoryForm = document.getElementById('categoryForm');
    categoryForm.elements.name.value = categoryName;
    categoryForm.dataset.editId = categoryId;
    
    // Show the form container
    categoryFormContainer.style.display = 'block';
    console.log('Category edit mode activated for ID:', categoryId);
}

// Handle category delete
async function handleCategoryDelete(event) {
    const categoryItem = event.target.closest('.category-item');
    const categoryId = categoryItem.dataset.id;
    const categoryName = categoryItem.querySelector('.category-name').textContent;
    
    if (confirm(`Er du sikker på at du vil slette kategorien "${categoryName}"?`)) {
        try {
            const categories = JSON.parse(localStorage.getItem(STORAGE_KEYS.CATEGORIES) || '[]');
            const newCategories = categories.filter(cat => cat.id !== categoryId);
            localStorage.setItem(STORAGE_KEYS.CATEGORIES, JSON.stringify(newCategories));
            console.log('Category deleted successfully:', categoryId);
            await loadCategories(); // Refresh the list
        } catch (error) {
            console.error('Error deleting category:', error);
            alert('Feil ved sletting av kategori: ' + error.message);
        }
    }
}

// Handle form submissions
async function handleFormSubmit(event, formType) {
    event.preventDefault();
    const form = event.target;
    const formData = new FormData(form);

    try {
        if (formType === 'categoryForm') {
            const categoryData = {
                name: formData.get('name'),
                updatedAt: new Date().toISOString(),
                updatedBy: UserManager.getCurrentUser().email
            };

            if (form.dataset.editId) {
                const categories = JSON.parse(localStorage.getItem(STORAGE_KEYS.CATEGORIES) || '[]');
                const index = categories.findIndex(cat => cat.id === form.dataset.editId);
                if (index !== -1) {
                    categories[index] = { ...categories[index], ...categoryData };
                }
            } else {
                categoryData.createdAt = new Date().toISOString();
                categoryData.createdBy = UserManager.getCurrentUser().email;
                const categories = JSON.parse(localStorage.getItem(STORAGE_KEYS.CATEGORIES) || '[]');
                categories.push(categoryData);
            }

            localStorage.setItem(STORAGE_KEYS.CATEGORIES, JSON.stringify(categories));
            form.reset();
            delete form.dataset.editId;
            categoryFormContainer.style.display = 'none';
            await loadCategories(); // Refresh the categories list
        }
        // ... existing code for other form types ...
    } catch (error) {
        console.error('Error in form submission:', error);
        alert('An error occurred. Please check the console for details.');
    }
}

// Initialize admin panel
async function initializeAdminPanel() {
    if (isAdminPanelInitialized) {
        console.log('Admin panel already initialized');
        return;
    }

    console.group('Initializing Admin Panel');
    console.log('Starting admin panel initialization...');

    try {
        // Initialize DOM elements first
        initializeDOMElements();

        // Check if required DOM elements exist
        console.log('Checking required DOM elements...');
        if (!productsGrid || !categoriesList || !ordersList) {
            console.error('Required DOM elements not found:', {
                productsGrid: !!productsGrid,
                categoriesList: !!categoriesList,
                ordersList: !!ordersList
            });
            throw new Error('Required DOM elements not found');
        }
        console.log('All required DOM elements found');

        // Show initial section and load data
        console.log('Showing initial section...');
        switchSection('products');
        await loadCategories();
        console.log('Initial section displayed and data loaded');

        isAdminPanelInitialized = true;
        console.log('Admin panel initialization completed successfully');
    } catch (error) {
        console.error('Error during admin panel initialization:', error);
        throw error;
    } finally {
        console.groupEnd();
    }
}

// Function to switch between sections
function switchSection(sectionId) {
    console.log('Switching to section:', sectionId);
    
    // Hide all sections
    document.querySelectorAll('.admin-section').forEach(section => {
        section.classList.remove('active');
    });
    
    // Remove active class from all nav buttons
    document.querySelectorAll('.nav-btn').forEach(btn => {
        btn.classList.remove('active');
    });
    
    // Show selected section
    const targetSection = document.getElementById(sectionId);
    if (targetSection) {
        targetSection.classList.add('active');
        // Add active class to corresponding nav button
        const activeBtn = document.querySelector(`.nav-btn[data-tab="${sectionId}"]`);
        if (activeBtn) {
            activeBtn.classList.add('active');
        }
    }
}

// Load categories from localStorage
async function loadCategories() {
    console.log('Loading categories...');
    try {
        const categories = JSON.parse(localStorage.getItem(STORAGE_KEYS.CATEGORIES) || '[]');
        
        if (categoriesList) {
            categoriesList.innerHTML = categories.map(category => `
                <div class="category-item" data-id="${category.id}">
                    <span class="category-name">${category.name}</span>
                    <div class="category-actions">
                        <button class="edit-category-btn">Rediger</button>
                        <button class="delete-category-btn">Slett</button>
                    </div>
                </div>
            `).join('');

            // Add event listeners for edit and delete
            categoriesList.querySelectorAll('.category-item').forEach(item => {
                const id = item.dataset.id;
                item.querySelector('.edit-category-btn').addEventListener('click', () => editCategory(id));
                item.querySelector('.delete-category-btn').addEventListener('click', () => deleteCategory(id));
            });
        }

        // Update product category select
        const categorySelect = document.getElementById('productCategory');
        if (categorySelect) {
            categorySelect.innerHTML = `
                <option value="">Velg kategori</option>
                ${categories.map(cat => `<option value="${cat.id}">${cat.name}</option>`).join('')}
            `;
        }
    } catch (error) {
        console.error('Error loading categories:', error);
        alert('Feil ved lasting av kategorier: ' + error.message);
    }
}

// Edit category
function editCategory(categoryId) {
    const categories = JSON.parse(localStorage.getItem(STORAGE_KEYS.CATEGORIES) || '[]');
    const category = categories.find(cat => cat.id === categoryId);
    
    if (category) {
        const form = document.getElementById('categoryForm');
        form.elements.name.value = category.name;
        form.dataset.editId = categoryId;
        categoryFormContainer.style.display = 'block';
    }
}

// Delete category
async function deleteCategory(categoryId) {
    if (!checkAdminAccess()) return;

    if (confirm('Er du sikker på at du vil slette denne kategorien?')) {
        const categories = JSON.parse(localStorage.getItem(STORAGE_KEYS.CATEGORIES) || '[]');
        const newCategories = categories.filter(cat => cat.id !== categoryId);
        localStorage.setItem(STORAGE_KEYS.CATEGORIES, JSON.stringify(newCategories));
        await loadCategories();
    }
}

// Initialize when DOM is loaded
document.addEventListener('DOMContentLoaded', initializeAdminPanel); 