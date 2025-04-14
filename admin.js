// Simple test to check if script is loaded
console.log('Admin script loaded and running!');

// Global variables
let productsGrid;
let categoriesList;
let ordersList;
let imagePreview;
let productForm;
let productFormContainer;
let isFirebaseInitialized = false;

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
        await window.firebaseDb.enableNetwork();
        console.log('Firestore network connection enabled');
        return true;
    } catch (error) {
        console.error('Error connecting to Firestore:', error);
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
function initializeAdminPanel() {
    console.log('Initializing admin panel...');
    
    // Get DOM elements
    productsGrid = document.querySelector('.products-grid');
    categoriesList = document.querySelector('.categories-list');
    ordersList = document.querySelector('.orders-list');
    imagePreview = document.querySelector('.image-preview');
    productForm = document.getElementById('productForm');
    productFormContainer = document.querySelector('.product-form-container');

    // Log the state of all important elements
    console.log('DOM elements initialization check:');
    console.log('- Products Grid:', productsGrid ? 'Found' : 'Missing');
    console.log('- Categories List:', categoriesList ? 'Found' : 'Missing');
    console.log('- Orders List:', ordersList ? 'Found' : 'Missing');
    console.log('- Image Preview:', imagePreview ? 'Found' : 'Missing');
    console.log('- Product Form:', productForm ? 'Found' : 'Missing');
    console.log('- Product Form Container:', productFormContainer ? 'Found' : 'Missing');

    // Check if any required elements are missing
    if (!productsGrid || !categoriesList || !ordersList || !productForm || !productFormContainer) {
        console.error('Some required DOM elements are missing!');
        return;
    }

    console.log('All required DOM elements found, continuing initialization...');

    // Add event listeners for navigation
    const navBtns = document.querySelectorAll('.nav-btn');
    const sections = document.querySelectorAll('.admin-section');
    
    console.log('Found nav buttons:', navBtns.length);
    console.log('Found sections:', sections.length);
    
    navBtns.forEach(btn => {
        console.log('Adding click listener to button:', btn.dataset.tab);
        btn.addEventListener('click', (e) => {
            e.preventDefault();
            const target = btn.dataset.tab;
            console.log('Button clicked! Target:', target);
            console.log('Button text:', btn.textContent);
            
            navBtns.forEach(b => {
                console.log('Removing active from:', b.textContent);
                b.classList.remove('active');
            });
            sections.forEach(s => {
                console.log('Removing active from section:', s.id);
                s.classList.remove('active');
            });
            
            console.log('Adding active class to button');
            btn.classList.add('active');
            
            const targetSection = document.getElementById(target);
            console.log('Target section found:', targetSection ? 'yes' : 'no');
            if (targetSection) {
                console.log('Adding active class to section:', target);
                targetSection.classList.add('active');
            } else {
                console.error('Target section not found:', target);
            }
        });
    });

    // Add event listener for add product button
    const addProductBtn = document.querySelector('.add-product-btn');
    console.log('Add product button found:', addProductBtn ? 'yes' : 'no');
    
    if (addProductBtn) {
        addProductBtn.addEventListener('click', (e) => {
            e.preventDefault();
            console.log('Add product button clicked');
            console.log('Product form exists:', productForm ? 'yes' : 'no');
            console.log('Product form container exists:', productFormContainer ? 'yes' : 'no');
            
            if (productForm) {
                productForm.reset();
                productForm.dataset.editId = '';
                console.log('Form reset complete');
            }
            
            if (productFormContainer) {
                productFormContainer.style.display = 'block';
                console.log('Form container displayed');
            }
        });
    }

    // Add event listener for cancel button
    const cancelBtn = document.querySelector('.cancel-btn');
    if (cancelBtn) {
        cancelBtn.addEventListener('click', () => {
            console.log('Cancel button clicked');
            productFormContainer.style.display = 'none';
            productForm.reset();
            productForm.dataset.editId = '';
        });
    }

    // Add event listener for form submission
    if (productForm) {
        productForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            console.log('Product form submitted');

            if (!checkAuth()) {
                alert('You must be logged in to add a product');
                return;
            }

            try {
                const formData = new FormData(productForm);
                const productData = {
                    name: formData.get('productName'),
                    category: formData.get('productCategory'),
                    price: formData.get('productPrice'),
                    description: formData.get('productDescription'),
                    createdBy: window.currentUser?.uid || 'unknown'
                };

                // Handle image upload if present
                const imageFile = formData.get('productImage');
                if (imageFile && imageFile.size > 0) {
                    const storageRef = window.firebaseStorage.ref(`products/${Date.now()}_${imageFile.name}`);
                    await storageRef.put(imageFile);
                    const downloadURL = await storageRef.getDownloadURL();
                    productData.imageUrl = downloadURL;
                }

                // Save product to Firestore
                await saveProduct(productData);
                
                // Reset form and hide container
                productForm.reset();
                productFormContainer.style.display = 'none';
                
                // Reload products list
                await loadProducts();
                
                alert('Product added successfully!');
            } catch (error) {
                console.error('Error saving product:', error);
                alert('Error saving product: ' + error.message);
            }
        });
    }

    // Load initial data
    console.log('Loading initial data...');
    loadProducts();
    loadCategories();
    loadOrders();
}

// Wait for Firebase initialization
document.addEventListener('DOMContentLoaded', async () => {
    console.log('DOM Content Loaded');
    
    let attempts = 0;
    const maxAttempts = 10;
    
    const checkFirebase = setInterval(async () => {
        try {
            console.log('Checking Firebase initialization...');
            console.log('Firebase DB:', window.firebaseDb);
            console.log('Firebase Storage:', window.firebaseStorage);
            console.log('Firebase Auth:', window.firebaseAuth);
            
            if (window.firebaseDb && window.firebaseStorage && !isFirebaseInitialized) {
                console.log('Firebase is ready');
                clearInterval(checkFirebase);
                isFirebaseInitialized = true;
                
                const isConnected = await checkFirestoreConnection();
                if (isConnected) {
                    console.log('Firestore connection established');
                    initializeAdminPanel();
                } else {
                    console.error('Could not establish connection to Firestore');
                    alert('Помилка підключення до бази даних. Будь ласка, перевірте підключення до інтернету та оновіть сторінку.');
                }
            }
            
            attempts++;
            if (attempts >= maxAttempts) {
                clearInterval(checkFirebase);
                console.error('Firebase initialization timeout');
                alert('Помилка ініціалізації Firebase. Будь ласка, оновіть сторінку.');
            }
        } catch (error) {
            console.error('Error during initialization:', error);
            clearInterval(checkFirebase);
            alert('Помилка ініціалізації. Будь ласка, оновіть сторінку.');
        }
    }, 1000);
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