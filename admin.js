// Simple test to check if script is loaded
console.log('Admin script loaded and running!');

// Global variables
let productsGrid;
let categoriesList;
let ordersList;
let imagePreview;
let productForm;
let productFormContainer;
let categoryFormContainer;
let isAdminPanelInitialized = false;

// Initialize DOM elements
function initializeDOMElements() {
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
            form.addEventListener('submit', handleFormSubmit);
        }
    });
}

// Handle category edit
async function handleCategoryEdit(e) {
    const categoryItem = e.target.closest('.category-item');
    const categoryId = categoryItem.dataset.id;
    const categoryName = categoryItem.querySelector('.category-name').textContent;
    
    const categoryForm = document.getElementById('categoryForm');
    const categoryNameInput = categoryForm.querySelector('#categoryName');
    
    categoryNameInput.value = categoryName;
    categoryForm.dataset.editId = categoryId;
    categoryFormContainer.style.display = 'block';
}

// Handle category delete
async function handleCategoryDelete(e) {
    if (!confirm('Er du sikker på at du vil slette denne kategorien?')) {
        return;
    }

    const categoryItem = e.target.closest('.category-item');
    const categoryId = categoryItem.dataset.id;

    try {
        const docRef = window.firestoreApi.doc('categories', categoryId);
        await window.firestoreApi.deleteDoc(docRef);
        await loadCategories();
        alert('Kategorien ble slettet!');
    } catch (error) {
        console.error('Error deleting category:', error);
        alert('Feil ved sletting av kategori: ' + error.message);
    }
}

// Handle form submissions
async function handleFormSubmit(e) {
    e.preventDefault();
    
    const form = e.target;
    const formId = form.id;

    try {
        if (formId === 'categoryForm') {
            console.log('Submitting category form...');
            const categoryData = {
                name: form.categoryName.value,
                createdAt: window.firestoreApi.serverTimestamp(),
                createdBy: window.currentUser.email
            };

            try {
                const categoriesRef = window.firestoreApi.collection('categories');
                if (form.dataset.editId) {
                    const docRef = window.firestoreApi.doc('categories', form.dataset.editId);
                    await window.firestoreApi.updateDoc(docRef, {
                        ...categoryData,
                        updatedAt: window.firestoreApi.serverTimestamp()
                    });
                } else {
                    await window.firestoreApi.addDoc(categoriesRef, categoryData);
                }

                form.reset();
                categoryFormContainer.style.display = 'none';
                await loadCategories();
                alert(form.dataset.editId ? 'Kategori oppdatert!' : 'Kategori lagt til!');
            } catch (error) {
                console.error('Error saving category:', error);
                alert('Feil ved lagring av kategori: ' + error.message);
            }
        }
    } catch (error) {
        console.error('Error handling form submission:', error);
        alert('Feil: ' + error.message);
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

// Load categories from Firestore
async function loadCategories() {
    try {
        const categoriesRef = window.firestoreApi.collection('categories');
        const snapshot = await window.firestoreApi.getDocs(categoriesRef);
        
        const categoriesHTML = [];
        snapshot.forEach((doc) => {
            const category = doc.data();
            categoriesHTML.push(`
                <div class="category-item" data-id="${doc.id}">
                    <span class="category-name">${category.name}</span>
                    <div class="category-actions">
                        <button class="edit-btn">Rediger</button>
                        <button class="delete-btn">Slett</button>
                    </div>
                </div>
            `);
        });
        
        categoriesList.innerHTML = categoriesHTML.join('');
        
        // Add event listeners for edit and delete buttons
        document.querySelectorAll('.category-item .edit-btn').forEach(btn => {
            btn.addEventListener('click', handleCategoryEdit);
        });
        
        document.querySelectorAll('.category-item .delete-btn').forEach(btn => {
            btn.addEventListener('click', handleCategoryDelete);
        });
    } catch (error) {
        console.error('Error loading categories:', error);
        categoriesList.innerHTML = '<p class="error">Feil ved lasting av kategorier</p>';
    }
}

// Initialize when DOM is loaded
document.addEventListener('DOMContentLoaded', initializeAdminPanel); 