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
            const categoryRef = window.firestoreApi.doc('categories', categoryId);
            await window.firestoreApi.deleteDoc(categoryRef);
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
                updatedAt: window.firestoreApi.serverTimestamp(),
                updatedBy: window.currentUser.uid
            };

            if (form.dataset.editId) {
                const docRef = window.firestoreApi.doc('categories', form.dataset.editId);
                await window.firestoreApi.updateDoc(docRef, categoryData);
                console.log('Category updated successfully');
            } else {
                categoryData.createdAt = window.firestoreApi.serverTimestamp();
                categoryData.createdBy = window.currentUser.uid;
                const categoriesRef = window.firestoreApi.collection('categories');
                await window.firestoreApi.addDoc(categoriesRef, categoryData);
                console.log('Category added successfully');
            }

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

// Load categories from Firestore
async function loadCategories() {
    console.log('Loading categories...');
    try {
        const categoriesRef = window.firestoreApi.collection('categories');
        const snapshot = await window.firestoreApi.getDocs(categoriesRef);
        const categoriesList = document.querySelector('.categories-list');
        
        if (!categoriesList) {
            console.error('Categories list element not found');
            return;
        }

        categoriesList.innerHTML = ''; // Clear existing list

        snapshot.forEach(doc => {
            const category = doc.data();
            const categoryItem = document.createElement('div');
            categoryItem.className = 'category-item';
            categoryItem.dataset.id = doc.id;
            
            categoryItem.innerHTML = `
                <span class="category-name">${category.name}</span>
                <div class="category-actions">
                    <button class="edit-btn">Rediger</button>
                    <button class="delete-btn">Slett</button>
                </div>
            `;

            // Add event listeners
            const editBtn = categoryItem.querySelector('.edit-btn');
            const deleteBtn = categoryItem.querySelector('.delete-btn');
            
            editBtn.addEventListener('click', handleCategoryEdit);
            deleteBtn.addEventListener('click', handleCategoryDelete);

            categoriesList.appendChild(categoryItem);
        });

        console.log('Categories loaded successfully');
    } catch (error) {
        console.error('Error loading categories:', error);
        alert('Feil ved lasting av kategorier: ' + error.message);
    }
}

async function deleteCategory(categoryId) {
    try {
        if (confirm('Are you sure you want to delete this category?')) {
            const docRef = window.firestoreApi.doc('categories', categoryId);
            await window.firestoreApi.deleteDoc(docRef);
            console.log('Category deleted successfully');
            await loadCategories();
        }
    } catch (error) {
        console.error('Error deleting category:', error);
        alert('Error deleting category. Please check the console for details.');
    }
}

async function handleCategorySubmit(event) {
    event.preventDefault();
    const form = event.target;
    const nameInput = form.querySelector('[name="name"]');
    const categoryName = nameInput.value.trim();
    
    if (!categoryName) {
        alert('Vennligst skriv inn et kategorinavn');
        return;
    }
    
    try {
        // Check if user is authenticated
        const user = window.currentUser;
        if (!user) {
            throw new Error('User is not authenticated');
        }

        console.log('Current user:', user.email);
        
        if (form.dataset.mode === 'edit') {
            // Edit existing category
            const categoryId = form.dataset.editId;
            console.log('Editing category:', categoryId);
            
            const categoryRef = window.firestoreApi.doc('categories', categoryId);
            await window.firestoreApi.updateDoc(categoryRef, {
                name: categoryName,
                updatedAt: window.firestoreApi.serverTimestamp(),
                updatedBy: user.email
            });
            console.log('Category updated successfully:', categoryId);
        } else {
            // Create new category
            console.log('Creating new category:', categoryName);
            
            const categoryData = {
                name: categoryName,
                createdAt: window.firestoreApi.serverTimestamp(),
                updatedAt: window.firestoreApi.serverTimestamp(),
                createdBy: user.email,
                updatedBy: user.email
            };
            
            const docRef = await window.firestoreApi.addDoc(
                window.firestoreApi.collection('categories'),
                categoryData
            );
            console.log('New category created successfully with ID:', docRef.id);
        }
        
        // Reset form and reload categories
        form.reset();
        form.dataset.mode = 'create';
        delete form.dataset.editId;
        await loadCategories();
        
    } catch (error) {
        console.error('Error saving category:', error);
        alert('Feil ved lagring av kategori: ' + error.message);
    }
}

// Initialize when DOM is loaded
document.addEventListener('DOMContentLoaded', initializeAdminPanel); 