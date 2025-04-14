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
let isFirebaseInitialized = false;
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

    // Add handlers for add buttons
    const addProductBtn = document.querySelector('.add-product-btn');
    const addCategoryBtn = document.querySelector('.add-category-btn');
    const cancelBtns = document.querySelectorAll('.cancel-btn');

    if (addProductBtn) {
        addProductBtn.addEventListener('click', () => {
            console.log('Opening product form...');
            // Reset form if it was used for editing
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
}

// Handle login form
document.getElementById('loginForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    const email = document.getElementById('email').value;
    const password = document.getElementById('password').value;

    try {
        await window.firebaseAuth.signInWithEmailAndPassword(email, password);
    } catch (error) {
        console.error('Login error:', error);
        alert('Feil ved innlogging. Sjekk e-post og passord.');
    }
});

// Add direct event listener to document for testing
document.addEventListener('click', function(e) {
    console.log('Document clicked!', e.target);
    if (e.target.classList.contains('nav-btn')) {
        console.log('Nav button clicked directly!');
    }
    if (e.target.classList.contains('add-product-btn')) {
        console.log('Add product button clicked directly!');
    }
});

// Add this function at the beginning of the file
function checkAuth() {
    if (!window.currentUser) {
        console.error('User not authenticated');
        alert('You must be logged in to perform this action');
        return false;
    }
    return true;
}

// Функція для перевірки з'єднання з Firestore
async function checkFirestoreConnection() {
    try {
        // Try to access the database
        await window.firebaseDb.collection('system').doc('status').set({
            lastCheck: firebase.firestore.FieldValue.serverTimestamp()
        });
        console.log('Firestore network connection enabled');
        return true;
    } catch (error) {
        console.error('Error connecting to Firestore:', error);
        
        // Check if the error is due to missing database
        if (error.code === 'not-found' && error.message.includes('database (default) does not exist')) {
            alert('База даних не створена. Будь ласка, створіть Firestore Database у Firebase Console.');
            console.error('Database not created. Please create Firestore Database in Firebase Console');
        } else if (error.code === 'permission-denied') {
            alert('Немає прав доступу до бази даних. Перевірте правила безпеки Firestore.');
            console.error('Permission denied. Please check Firestore security rules');
        } else {
            alert('Помилка підключення до бази даних. Перевірте підключення до інтернету.');
        }
        return false;
    }
}

// Функція для повторних спроб підключення
async function retryOperation(operation, maxAttempts = 3) {
    let lastError;
    for (let attempt = 1; attempt <= maxAttempts; attempt++) {
        try {
            await checkFirestoreConnection();
            return await operation();
        } catch (error) {
            console.error(`Attempt ${attempt} failed:`, error);
            lastError = error;
            if (attempt < maxAttempts) {
                await new Promise(resolve => setTimeout(resolve, 1000 * attempt));
                await window.firebaseDb.disableNetwork();
                await window.firebaseDb.enableNetwork();
            }
        }
    }
    throw lastError;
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
            throw new Error('Required DOM elements not found. Please check if the page is loaded correctly.');
        }
        console.log('All required DOM elements found');

        // Initialize navigation
        console.log('Setting up navigation handlers...');
        const navButtons = document.querySelectorAll('.nav-btn');
        navButtons.forEach(button => {
            button.addEventListener('click', (e) => {
                console.log('Navigation clicked:', e.target.dataset.tab);
                const targetSection = e.target.dataset.tab;
                switchSection(targetSection);
            });
        });
        console.log('Navigation handlers set up successfully');

        // Initialize forms
        console.log('Setting up form handlers...');
        const forms = document.querySelectorAll('form');
        forms.forEach(form => {
            form.addEventListener('submit', (e) => {
                console.log('Form submitted:', form.id);
                e.preventDefault();
                handleFormSubmit(e);
            });
        });
        console.log('Form handlers set up successfully');

        // Show initial section
        console.log('Showing initial section...');
        switchSection('products');
        console.log('Initial section displayed');

        // Load initial data
        await Promise.all([
            loadProducts(),
            loadCategories(),
            loadOrders()
        ]);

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

// Wait for Firebase initialization and handle auth state
window.firebaseAuth?.onAuthStateChanged(async (user) => {
    console.log('Auth state changed:', user ? 'User logged in' : 'No user');
    
    if (user) {
        try {
            await initializeAdminPanel();
        } catch (error) {
            console.error('Failed to initialize admin panel:', error);
            const adminContainer = document.getElementById('adminContainer');
            if (adminContainer) {
                adminContainer.innerHTML = `
                    <div class="error-container" style="padding: 20px; color: red; text-align: center;">
                        <h2>Error Initializing Admin Panel</h2>
                        <p>${error.message}</p>
                        <button onclick="location.reload()">Retry</button>
                    </div>
                `;
            }
        }
    }
});

async function saveProduct(productData) {
    return retryOperation(async () => {
        console.log('Collection reference created');
        
        // Create a clean product object with no undefined values
        const cleanProductData = {
            name: productData.name || '',
            category: productData.category || '',
            price: Number(productData.price) || 0,
            description: productData.description || '',
            createdAt: firebase.firestore.FieldValue.serverTimestamp(),
            updatedAt: firebase.firestore.FieldValue.serverTimestamp(),
            createdBy: productData.createdBy || 'unknown'
        };

        if (productData.imageUrl) {
            cleanProductData.imageUrl = productData.imageUrl;
        }

        console.log('Final product data to save:', cleanProductData);
        const docRef = await window.firebaseDb.collection('products').add(cleanProductData);
        console.log('Product added successfully with ID:', docRef.id);
        return docRef;
    });
}

// Load Products
async function loadProducts() {
    try {
        const snapshot = await window.firebaseDb.collection('products').orderBy('createdAt', 'desc').get();
        
        productsGrid.innerHTML = '';
        snapshot.forEach(doc => {
            const product = doc.data();
            const productCard = document.createElement('div');
            productCard.className = 'product-card';
            productCard.innerHTML = `
                <img src="${product.imageUrl || ''}" alt="${product.name}">
                <h3>${product.name}</h3>
                <p>${product.description}</p>
                <div class="price">${product.price} NOK</div>
                <div class="product-actions">
                    <button class="edit-btn" data-product-id="${doc.id}">Rediger</button>
                    <button class="delete-btn" data-product-id="${doc.id}">Slett</button>
                </div>
            `;
            
            // Add event listeners
            const editBtn = productCard.querySelector('.edit-btn');
            const deleteBtn = productCard.querySelector('.delete-btn');
            
            editBtn.addEventListener('click', (e) => {
                console.log('Edit button clicked for product:', doc.id);
                editProduct(doc.id);
            });
            
            deleteBtn.addEventListener('click', (e) => {
                console.log('Delete button clicked for product:', doc.id);
                deleteProduct(doc.id);
            });
            
            productsGrid.appendChild(productCard);
        });
    } catch (error) {
        console.error('Error loading products:', error);
    }
}

// Load Categories
async function loadCategories() {
    try {
        const snapshot = await window.firebaseDb.collection('categories').orderBy('createdAt', 'desc').get();
        
        categoriesList.innerHTML = '';
        snapshot.forEach(doc => {
            const category = doc.data();
            const categoryCard = document.createElement('div');
            categoryCard.className = 'category-card';
            categoryCard.innerHTML = `
                <h3>${category.name}</h3>
                <div class="category-actions">
                    <button class="edit-btn" data-category-id="${doc.id}">Rediger</button>
                    <button class="delete-btn" data-category-id="${doc.id}">Slett</button>
                </div>
            `;
            
            // Add event listeners
            const editBtn = categoryCard.querySelector('.edit-btn');
            const deleteBtn = categoryCard.querySelector('.delete-btn');
            
            editBtn.addEventListener('click', (e) => {
                console.log('Edit button clicked for category:', doc.id);
                editCategory(doc.id);
            });
            
            deleteBtn.addEventListener('click', (e) => {
                console.log('Delete button clicked for category:', doc.id);
                deleteCategory(doc.id);
            });
            
            categoriesList.appendChild(categoryCard);
        });
    } catch (error) {
        console.error('Error loading categories:', error);
    }
}

// Load Orders
async function loadOrders() {
    try {
        const snapshot = await window.firebaseDb.collection('orders').orderBy('createdAt', 'desc').get();
        
        ordersList.innerHTML = '';
        snapshot.forEach(doc => {
            const order = doc.data();
            const orderItem = document.createElement('div');
            orderItem.className = 'order-item';
            orderItem.innerHTML = `
                <h3>Ordre #${doc.id}</h3>
                <p>Kunde: ${order.customerName}</p>
                <p>Total: ${order.total} NOK</p>
                <p>Status: ${order.status}</p>
                <div class="order-actions">
                    <button class="update-status-btn" data-order-id="${doc.id}">Oppdater status</button>
                </div>
            `;
            
            // Add event listener
            const updateBtn = orderItem.querySelector('.update-status-btn');
            updateBtn.addEventListener('click', (e) => {
                console.log('Update status button clicked for order:', doc.id);
                updateOrderStatus(doc.id);
            });
            
            ordersList.appendChild(orderItem);
        });
    } catch (error) {
        console.error('Error loading orders:', error);
    }
}

// Edit Product
function editProduct(productId) {
    if (!checkAuth()) return;
    
    try {
        if (!productId) {
            throw new Error('Product ID is required');
        }
        
        window.firebaseDb.collection('products').doc(productId).get().then(docSnap => {
            if (docSnap.exists) {
                const product = docSnap.data();
                const nameInput = document.getElementById('productName');
                const categoryInput = document.getElementById('productCategory');
                const priceInput = document.getElementById('productPrice');
                const descriptionInput = document.getElementById('productDescription');
                
                if (!nameInput || !categoryInput || !priceInput || !descriptionInput) {
                    throw new Error('Required form elements not found');
                }
                
                nameInput.value = product.name;
                categoryInput.value = product.category;
                priceInput.value = product.price;
                descriptionInput.value = product.description;
                
                if (product.imageUrl) {
                    imagePreview.innerHTML = `<img src="${product.imageUrl}" alt="Preview">`;
                }
                
                productForm.dataset.editId = productId;
                productFormContainer.style.display = 'block';
                document.getElementById('products').scrollIntoView();
            } else {
                throw new Error('Product not found');
            }
        }).catch(error => {
            console.error('Error loading product:', error);
            alert('Помилка при завантаженні продукту: ' + error.message);
        });
    } catch (error) {
        console.error('Error in editProduct:', error);
        alert('Помилка при редагуванні продукту: ' + error.message);
    }
}

// Delete Product
function deleteProduct(productId) {
    if (!checkAuth()) return;
    
    try {
        if (!productId) {
            throw new Error('Product ID is required');
        }
        
        if (confirm('Ви впевнені, що хочете видалити цей продукт?')) {
            window.firebaseDb.collection('products').doc(productId).delete().then(() => {
                loadProducts();
                alert('Продукт успішно видалено!');
            }).catch(error => {
                console.error('Error deleting product:', error);
                alert('Помилка при видаленні продукту: ' + error.message);
            });
        }
    } catch (error) {
        console.error('Error in deleteProduct:', error);
        alert('Помилка при видаленні продукту: ' + error.message);
    }
}

// Edit Category
function editCategory(categoryId) {
    if (!checkAuth()) return;
    
    try {
        if (!categoryId) {
            throw new Error('Category ID is required');
        }
        
        window.firebaseDb.collection('categories').doc(categoryId).get().then(docSnap => {
            if (docSnap.exists) {
                const category = docSnap.data();
                const nameInput = document.getElementById('categoryName');
                const form = document.getElementById('categoryForm');
                
                if (!nameInput || !form) {
                    throw new Error('Required form elements not found');
                }
                
                nameInput.value = category.name;
                form.dataset.editId = categoryId;
            } else {
                throw new Error('Category not found');
            }
        }).catch(error => {
            console.error('Error loading category:', error);
            alert('Помилка при завантаженні категорії: ' + error.message);
        });
    } catch (error) {
        console.error('Error in editCategory:', error);
        alert('Помилка при редагуванні категорії: ' + error.message);
    }
}

// Delete Category
function deleteCategory(categoryId) {
    if (!checkAuth()) return;
    
    try {
        if (!categoryId) {
            throw new Error('Category ID is required');
        }
        
        if (confirm('Ви впевнені, що хочете видалити цю категорію?')) {
            window.firebaseDb.collection('categories').doc(categoryId).delete().then(() => {
                loadCategories();
                alert('Категорію успішно видалено!');
            }).catch(error => {
                console.error('Error deleting category:', error);
                alert('Помилка при видаленні категорії: ' + error.message);
            });
        }
    } catch (error) {
        console.error('Error in deleteCategory:', error);
        alert('Помилка при видаленні категорії: ' + error.message);
    }
}

// Update Order Status
function updateOrderStatus(orderId) {
    if (!checkAuth()) return;
    
    try {
        if (!orderId) {
            throw new Error('Order ID is required');
        }
        
        const newStatus = prompt('Введіть новий статус замовлення:');
        if (newStatus) {
            window.firebaseDb.collection('orders').doc(orderId).update({
                status: newStatus,
                updatedAt: firebase.firestore.FieldValue.serverTimestamp()
            }).then(() => {
                loadOrders();
                alert('Статус замовлення оновлено!');
            }).catch(error => {
                console.error('Error updating order:', error);
                alert('Помилка при оновленні статусу замовлення: ' + error.message);
            });
        }
    } catch (error) {
        console.error('Error in updateOrderStatus:', error);
        alert('Помилка при оновленні статусу замовлення: ' + error.message);
    }
}

// Handle form submissions
async function handleFormSubmit(e) {
    e.preventDefault();
    if (!checkAuth()) return;

    const form = e.target;
    const formId = form.id;

    try {
        // Check database connection first
        const isConnected = await checkFirestoreConnection();
        if (!isConnected) {
            throw new Error('Не вдалося підключитися до бази даних');
        }

        if (formId === 'productForm') {
            const productData = {
                name: form.productName.value,
                category: form.productCategory.value,
                price: parseFloat(form.productPrice.value),
                description: form.productDescription.value,
                createdBy: window.currentUser.email
            };

            // Handle image upload if present
            const imageFile = form.productImage.files[0];
            if (imageFile) {
                const storageRef = window.firebaseStorage.ref();
                const imageRef = storageRef.child(`products/${Date.now()}_${imageFile.name}`);
                const snapshot = await imageRef.put(imageFile);
                productData.imageUrl = await snapshot.ref.getDownloadURL();
            }

            if (form.dataset.editId) {
                // Update existing product
                await window.firebaseDb.collection('products').doc(form.dataset.editId).update({
                    ...productData,
                    updatedAt: firebase.firestore.FieldValue.serverTimestamp()
                });
            } else {
                // Create new product
                await saveProduct(productData);
            }

            form.reset();
            productFormContainer.style.display = 'none';
            await loadProducts();
            alert(form.dataset.editId ? 'Produkt oppdatert!' : 'Produkt lagt til!');

        } else if (formId === 'categoryForm') {
            const categoryData = {
                name: form.categoryName.value,
                createdAt: firebase.firestore.FieldValue.serverTimestamp(),
                createdBy: window.currentUser.email
            };

            try {
                if (form.dataset.editId) {
                    // Update existing category
                    await window.firebaseDb.collection('categories').doc(form.dataset.editId).update({
                        ...categoryData,
                        updatedAt: firebase.firestore.FieldValue.serverTimestamp()
                    });
                } else {
                    // Create new category
                    await window.firebaseDb.collection('categories').add(categoryData);
                }

                form.reset();
                categoryFormContainer.style.display = 'none';
                await loadCategories();
                alert(form.dataset.editId ? 'Kategori oppdatert!' : 'Kategori lagt til!');
            } catch (error) {
                console.error('Error saving category:', error);
                if (error.code === 'permission-denied') {
                    alert('Немає прав доступу для створення категорії');
                } else {
                    alert('Помилка при збереженні категорії: ' + error.message);
                }
            }
        }
    } catch (error) {
        console.error('Error handling form submission:', error);
        alert('Помилка: ' + error.message);
    }
}

// Make functions globally available
window.editProduct = editProduct;
window.deleteProduct = deleteProduct;
window.editCategory = editCategory;
window.deleteCategory = deleteCategory;
window.updateOrderStatus = updateOrderStatus;
window.loadProducts = loadProducts;
window.loadCategories = loadCategories;
window.loadOrders = loadOrders;
window.initializeAdminPanel = initializeAdminPanel; 