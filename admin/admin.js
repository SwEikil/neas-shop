// Constants for localStorage
const STORAGE_KEYS = {
    CATEGORIES: 'neas_categories',
    PRODUCTS: 'neas_products',
    ORDERS: 'neas_orders'
};

// Default categories from index.html
const DEFAULT_CATEGORIES = [
    { id: '1', name: 'Mobil og smartklokker', icon: 'phone-black.svg' },
    { id: '2', name: 'PC, datautstyr og kontor', icon: 'pc-black.svg' },
    { id: '3', name: 'TV, lyd og smarte hjem', icon: 'tv-black.svg' },
    { id: '4', name: 'Gaming', icon: 'game_black.svg' },
    { id: '5', name: 'PC-komponenter', icon: 'cpu-black.svg' },
    { id: '6', name: 'OUTLET', icon: 'outlet.svg' },
    { id: '7', name: 'PC & MONITOR', icon: 'pc.svg' },
    { id: '8', name: 'HVITEVARER', icon: 'hvitevarer.svg' },
    { id: '9', name: 'TV & SMARTE HJEM', icon: 'tv.svg' },
    { id: '10', name: 'MOBIL & NETTBRETT', icon: 'mobil.svg' },
    { id: '11', name: 'GAMING', icon: 'gaming.svg' },
    { id: '12', name: 'HJEM & KJØKKENUTSTYR', icon: 'kjøkkenutsyr.svg' },
    { id: '13', name: 'KJØKKEN & VASKEROM', icon: 'kjøkken.svg' },
    { id: '14', name: 'PERSONLIG PLEIE', icon: 'personlig_pleie.svg' }
];

// Global variables
let productsGrid;
let categoriesList;
let ordersList;
let imagePreview;
let productForm;
let productFormContainer;
let categoryFormContainer;
let isAdminPanelInitialized = false;

// Initialize default categories if none exist
function initializeDefaultCategories() {
    const existingCategories = JSON.parse(localStorage.getItem(STORAGE_KEYS.CATEGORIES) || '[]');
    if (existingCategories.length === 0) {
        localStorage.setItem(STORAGE_KEYS.CATEGORIES, JSON.stringify(DEFAULT_CATEGORIES));
        console.log('Default categories initialized');
    }
}

// Check admin access
function checkAdminAccess() {
    const currentUser = UserManager.getCurrentUser();
    if (!currentUser || !currentUser.isAdmin) {
        window.location.href = '../index.html';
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

    // Add handlers for product edit and delete buttons
    if (productsGrid) {
        productsGrid.addEventListener('click', (e) => {
            if (e.target.classList.contains('edit-product-btn')) {
                handleProductEdit(e);
            } else if (e.target.classList.contains('delete-product-btn')) {
                handleProductDelete(e);
            }
        });
    }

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

    // Add image preview handler
    const productImageInput = document.getElementById('productImage');
    if (productImageInput && imagePreview) {
        productImageInput.addEventListener('change', (e) => {
            const file = e.target.files[0];
            if (file) {
                const reader = new FileReader();
                reader.onload = (e) => {
                    imagePreview.innerHTML = `<img src="${e.target.result}" alt="Preview">`;
                };
                reader.readAsDataURL(file);
            }
        });
    }

    // Initial load
    loadCategories();
    loadProducts();
    loadOrders();
}

// Handle product edit
async function handleProductEdit(event) {
    const productItem = event.target.closest('.product-item');
    const productId = productItem.dataset.id;
    const products = JSON.parse(localStorage.getItem(STORAGE_KEYS.PRODUCTS) || '[]');
    const product = products.find(p => p.id === productId);
    
    if (product) {
        // Populate the form for editing
        const productForm = document.getElementById('productForm');
        productForm.elements.name.value = product.name;
        productForm.elements.price.value = product.price;
        productForm.elements.category.value = product.category;
        productForm.elements.brand.value = product.brand || '';
        productForm.elements.description.value = product.description || '';
        productForm.dataset.editId = productId;
        
        // Show image preview if exists
        if (product.image && imagePreview) {
            imagePreview.innerHTML = `<img src="${product.image}" alt="${product.name}">`;
        }
        
        productFormContainer.style.display = 'block';
    }
}

// Handle product delete
async function handleProductDelete(event) {
    if (!checkAdminAccess()) return;
    
    const productItem = event.target.closest('.product-item');
    const productId = productItem.dataset.id;
    const productName = productItem.querySelector('.product-name').textContent;
    
    if (confirm(`Er du sikker på at du vil slette produktet "${productName}"?`)) {
        try {
            const products = JSON.parse(localStorage.getItem(STORAGE_KEYS.PRODUCTS) || '[]');
            const newProducts = products.filter(p => p.id !== productId);
            localStorage.setItem(STORAGE_KEYS.PRODUCTS, JSON.stringify(newProducts));
            productItem.remove();
            alert('Produkt slettet');
        } catch (error) {
            console.error('Error deleting product:', error);
            alert('Error deleting product: ' + error.message);
        }
    }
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
}

// Handle category delete
async function handleCategoryDelete(event) {
    if (!checkAdminAccess()) return;
    
    const categoryItem = event.target.closest('.category-item');
    const categoryId = categoryItem.dataset.id;
    const categoryName = categoryItem.querySelector('.category-name').textContent;
    
    if (confirm(`Er du sikker på at du vil slette kategorien "${categoryName}"?`)) {
        try {
            const categories = JSON.parse(localStorage.getItem(STORAGE_KEYS.CATEGORIES) || '[]');
            const newCategories = categories.filter(cat => cat.id !== categoryId);
            localStorage.setItem(STORAGE_KEYS.CATEGORIES, JSON.stringify(newCategories));
            categoryItem.remove();
            alert('Kategori slettet');
            
            // Reload products to update category displays
            await loadProducts();
        } catch (error) {
            console.error('Error deleting category:', error);
            alert('Error deleting category: ' + error.message);
        }
    }
}

// Handle form submissions
async function handleFormSubmit(event, formType) {
    event.preventDefault();
    
    if (!checkAdminAccess()) return;
    
    try {
        const form = event.target;
        const formData = new FormData(form);
        
        if (formType === 'productForm') {
            const productData = {
                name: formData.get('name'),
                price: Number(formData.get('price')),
                category: formData.get('category'),
                brand: formData.get('brand') || '',
                description: formData.get('description') || '',
                image: imagePreview.querySelector('img')?.src || '',
                updatedAt: new Date().toISOString(),
                updatedBy: UserManager.getCurrentUser().email
            };

            let products = JSON.parse(localStorage.getItem(STORAGE_KEYS.PRODUCTS) || '[]');
            if (!Array.isArray(products)) products = [];

            if (form.dataset.editId) {
                const index = products.findIndex(p => p.id === form.dataset.editId);
                if (index !== -1) {
                    products[index] = { ...products[index], ...productData };
                    alert('Produkt oppdatert');
                }
            } else {
                productData.id = Date.now().toString(); // Generate unique ID
                productData.createdAt = new Date().toISOString();
                productData.createdBy = UserManager.getCurrentUser().email;
                products.push(productData);
                alert('Produkt opprettet');
            }

            localStorage.setItem(STORAGE_KEYS.PRODUCTS, JSON.stringify(products));
            form.reset();
            delete form.dataset.editId;
            productFormContainer.style.display = 'none';
            await loadProducts(); // Refresh the products list
        } else if (formType === 'categoryForm') {
            const categoryData = {
                name: formData.get('name'),
                updatedAt: new Date().toISOString(),
                updatedBy: UserManager.getCurrentUser().email
            };

            let categories = JSON.parse(localStorage.getItem(STORAGE_KEYS.CATEGORIES) || '[]');
            if (!Array.isArray(categories)) categories = [];

            if (form.dataset.editId) {
                const index = categories.findIndex(cat => cat.id === form.dataset.editId);
                if (index !== -1) {
                    categories[index] = { ...categories[index], ...categoryData };
                    alert('Kategori oppdatert');
                }
            } else {
                categoryData.id = Date.now().toString(); // Generate unique ID
                categoryData.createdAt = new Date().toISOString();
                categoryData.createdBy = UserManager.getCurrentUser().email;
                categories.push(categoryData);
                alert('Kategori opprettet');
            }

            localStorage.setItem(STORAGE_KEYS.CATEGORIES, JSON.stringify(categories));
            form.reset();
            delete form.dataset.editId;
            categoryFormContainer.style.display = 'none';
            await loadCategories(); // Refresh the categories list
            
            // Також оновлюємо продукти, щоб відобразити нові категорії
            await loadProducts();
        }
    } catch (error) {
        console.error('Error in form submission:', error);
        alert('An error occurred: ' + error.message);
    }
}

// Load products
async function loadProducts() {
    try {
        // Show loading indicator
        if (productsGrid) {
            productsGrid.innerHTML = '<div class="loading">Laster produkter...</div>';
        }
        
        let products = JSON.parse(localStorage.getItem(STORAGE_KEYS.PRODUCTS) || '[]');
        if (!Array.isArray(products)) products = [];
        let categories = JSON.parse(localStorage.getItem(STORAGE_KEYS.CATEGORIES) || '[]');
        if (!Array.isArray(categories)) categories = [];
        
        // Update category select in product form
        const categorySelect = document.getElementById('productCategory');
        if (categorySelect) {
            categorySelect.innerHTML = '<option value="">Velg kategori</option>' +
                categories.map(cat => `<option value="${cat.id}">${cat.name}</option>`).join('');
        }

        // Render products grid
        if (productsGrid) {
            if (products.length === 0) {
                productsGrid.innerHTML = '<div class="no-items">Ingen produkter lagt til ennå</div>';
            } else {
                productsGrid.innerHTML = products.map(product => `
                    <div class="product-item" data-id="${product.id}">
                        <img src="${product.image || '../img/placeholder.jpg'}" alt="${product.name}">
                        <div class="product-info">
                            <h3 class="product-name">${product.name}</h3>
                            <p class="product-price">${product.price} kr</p>
                            <p class="product-category">${categories.find(c => c.id === product.category)?.name || 'Uncategorized'}</p>
                            <p class="product-brand">${product.brand || 'No brand'}</p>
                        </div>
                        <div class="product-actions">
                            <button class="edit-product-btn">Rediger</button>
                            <button class="delete-product-btn">Slett</button>
                        </div>
                    </div>
                `).join('');
            }
        }
    } catch (error) {
        console.error('Error loading products:', error);
        if (productsGrid) {
            productsGrid.innerHTML = `<div class="error">Error loading products: ${error.message}</div>`;
        }
    }
}

// Load categories
async function loadCategories() {
    try {
        // Show loading indicator
        if (categoriesList) {
            categoriesList.innerHTML = '<div class="loading">Laster kategorier...</div>';
        }
        
        const categories = JSON.parse(localStorage.getItem(STORAGE_KEYS.CATEGORIES) || '[]');
        
        // Render categories list
        if (categoriesList) {
            if (categories.length === 0) {
                categoriesList.innerHTML = '<div class="no-items">Ingen kategorier lagt til ennå</div>';
            } else {
                categoriesList.innerHTML = categories.map(category => `
                    <div class="category-item" data-id="${category.id}">
                        <span class="category-name">${category.name}</span>
                        <div class="category-actions">
                            <button class="edit-category-btn">Rediger</button>
                            <button class="delete-category-btn">Slett</button>
                        </div>
                    </div>
                `).join('');
            }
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
        if (categoriesList) {
            categoriesList.innerHTML = `<div class="error">Error loading categories: ${error.message}</div>`;
        }
    }
}

// Load orders
async function loadOrders() {
    if (ordersList) {
        ordersList.innerHTML = '<div class="no-items">Ingen bestillinger ennå</div>';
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
        // Initialize default categories first
        initializeDefaultCategories();
        
        // Initialize DOM elements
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

// Initialize when DOM is loaded
document.addEventListener('DOMContentLoaded', initializeAdminPanel); 