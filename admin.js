// Wait for Firebase initialization
document.addEventListener('DOMContentLoaded', () => {
    // Check if Firebase is initialized
    const checkFirebase = setInterval(() => {
        if (window.firebaseDb && window.firebaseStorage) {
            clearInterval(checkFirebase);
            console.log('Firebase is ready, initializing admin panel...');
            initializeAdminPanel();
        }
    }, 100);
});

function initializeAdminPanel() {
    // DOM Elements
    const navBtns = document.querySelectorAll('.nav-btn');
    const sections = document.querySelectorAll('.admin-section');
    const productForm = document.getElementById('productForm');
    const categoryForm = document.getElementById('categoryForm');
    const imageInput = document.getElementById('productImage');
    const imagePreview = document.querySelector('.image-preview');
    const productsGrid = document.querySelector('.products-grid');
    const categoriesList = document.querySelector('.categories-list');
    const ordersList = document.querySelector('.orders-list');
    const addProductBtn = document.querySelector('.add-product-btn');
    const productFormContainer = document.querySelector('.product-form-container');
    const cancelProductBtn = document.querySelector('.cancel-btn');

    // Navigation
    navBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            const target = btn.dataset.tab;
            navBtns.forEach(b => b.classList.remove('active'));
            sections.forEach(s => s.classList.remove('active'));
            btn.classList.add('active');
            document.getElementById(target).classList.add('active');
        });
    });

    // Show/Hide Product Form
    addProductBtn.addEventListener('click', () => {
        productFormContainer.style.display = 'block';
        productForm.reset();
        imagePreview.innerHTML = '';
        productForm.dataset.editId = '';
    });

    cancelProductBtn.addEventListener('click', () => {
        productFormContainer.style.display = 'none';
        productForm.reset();
        imagePreview.innerHTML = '';
        productForm.dataset.editId = '';
    });

    // Image Preview
    imageInput.addEventListener('change', (e) => {
        const file = e.target.files[0];
        if (file) {
            const reader = new FileReader();
            reader.onload = (e) => {
                imagePreview.innerHTML = `<img src="${e.target.result}" alt="Preview">`;
            };
            reader.readAsDataURL(file);
        }
    });

    // Add/Edit Product
    productForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        
        const name = document.getElementById('productName').value;
        const category = document.getElementById('productCategory').value;
        const price = document.getElementById('productPrice').value;
        const description = document.getElementById('productDescription').value;
        const imageFile = imageInput.files[0];
        const editId = productForm.dataset.editId;

        console.log('Starting to save product...');
        console.log('Product data:', { name, category, price, description });

        try {
            let imageUrl = '';
            if (imageFile) {
                console.log('Uploading image...', imageFile);
                const storageRef = ref(window.firebaseStorage, `products/${Date.now()}_${imageFile.name}`);
                console.log('Storage reference created');
                
                const snapshot = await uploadBytes(storageRef, imageFile);
                console.log('Image uploaded, getting URL...');
                
                imageUrl = await getDownloadURL(snapshot.ref);
                console.log('Image URL obtained:', imageUrl);
            }

            const productData = {
                name,
                category,
                price: parseFloat(price),
                description,
                updatedAt: serverTimestamp(),
                createdAt: editId ? undefined : serverTimestamp() // Add createdAt only for new products
            };

            if (imageUrl) {
                productData.imageUrl = imageUrl;
            }

            console.log('Preparing to save product data:', productData);

            if (editId) {
                console.log('Updating existing product...');
                const productRef = doc(window.firebaseDb, 'products', editId);
                await updateDoc(productRef, productData);
                console.log('Product updated successfully');
                alert('Produkt ble oppdatert!');
            } else {
                console.log('Adding new product...');
                const productsRef = collection(window.firebaseDb, 'products');
                console.log('Collection reference created');
                
                const docRef = await addDoc(productsRef, productData);
                console.log('Product added successfully with ID:', docRef.id);
                alert('Produkt ble lagt til!');
            }

            productForm.reset();
            imagePreview.innerHTML = '';
            productFormContainer.style.display = 'none';
            loadProducts();
        } catch (error) {
            console.error('Error saving product:', error);
            console.error('Error details:', {
                message: error.message,
                code: error.code,
                stack: error.stack
            });
            alert('Det oppstod en feil ved lagring av produktet. Vennligst prøv igjen.');
        }
    });

    // Add Category
    categoryForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        
        const name = document.getElementById('categoryName').value;

        try {
            const categoriesRef = collection(window.firebaseDb, 'categories');
            await addDoc(categoriesRef, {
                name,
                createdAt: serverTimestamp()
            });

            alert('Kategori ble lagt til!');
            categoryForm.reset();
            loadCategories();
        } catch (error) {
            console.error('Error adding category:', error);
            alert('Det oppstod en feil ved lagring av kategorien. Vennligst prøv igjen.');
        }
    });

    // Load Products
    async function loadProducts() {
        try {
            const productsRef = collection(window.firebaseDb, 'products');
            const q = query(productsRef, orderBy('createdAt', 'desc'));
            const snapshot = await getDocs(q);
            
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
                        <button class="edit-btn" onclick="editProduct('${doc.id}')">Rediger</button>
                        <button class="delete-btn" onclick="deleteProduct('${doc.id}')">Slett</button>
                    </div>
                `;
                productsGrid.appendChild(productCard);
            });
        } catch (error) {
            console.error('Error loading products:', error);
        }
    }

    // Load Categories
    async function loadCategories() {
        try {
            const categoriesRef = collection(window.firebaseDb, 'categories');
            const q = query(categoriesRef, orderBy('createdAt', 'desc'));
            const snapshot = await getDocs(q);
            
            categoriesList.innerHTML = '';
            snapshot.forEach(doc => {
                const category = doc.data();
                const categoryCard = document.createElement('div');
                categoryCard.className = 'category-card';
                categoryCard.innerHTML = `
                    <h3>${category.name}</h3>
                    <div class="category-actions">
                        <button class="edit-btn" onclick="editCategory('${doc.id}')">Rediger</button>
                        <button class="delete-btn" onclick="deleteCategory('${doc.id}')">Slett</button>
                    </div>
                `;
                categoriesList.appendChild(categoryCard);
            });
        } catch (error) {
            console.error('Error loading categories:', error);
        }
    }

    // Load Orders
    async function loadOrders() {
        try {
            const ordersRef = collection(window.firebaseDb, 'orders');
            const q = query(ordersRef, orderBy('createdAt', 'desc'));
            const snapshot = await getDocs(q);
            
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
                        <button class="edit-btn" onclick="updateOrderStatus('${doc.id}')">Oppdater status</button>
                    </div>
                `;
                ordersList.appendChild(orderItem);
            });
        } catch (error) {
            console.error('Error loading orders:', error);
        }
    }

    // Edit Product
    async function editProduct(productId) {
        try {
            const docRef = doc(window.firebaseDb, 'products', productId);
            const docSnap = await getDoc(docRef);
            
            if (docSnap.exists()) {
                const product = docSnap.data();
                document.getElementById('productName').value = product.name;
                document.getElementById('productCategory').value = product.category;
                document.getElementById('productPrice').value = product.price;
                document.getElementById('productDescription').value = product.description;
                
                if (product.imageUrl) {
                    imagePreview.innerHTML = `<img src="${product.imageUrl}" alt="Preview">`;
                }
                
                productForm.dataset.editId = productId;
                productFormContainer.style.display = 'block';
                document.getElementById('products').scrollIntoView();
            }
        } catch (error) {
            console.error('Error loading product:', error);
        }
    }

    // Delete Product
    async function deleteProduct(productId) {
        if (confirm('Er du sikker på at du vil slette dette produktet?')) {
            try {
                const productRef = doc(window.firebaseDb, 'products', productId);
                await deleteDoc(productRef);
                loadProducts();
            } catch (error) {
                console.error('Error deleting product:', error);
            }
        }
    }

    // Edit Category
    async function editCategory(categoryId) {
        try {
            const docRef = doc(window.firebaseDb, 'categories', categoryId);
            const docSnap = await getDoc(docRef);
            
            if (docSnap.exists()) {
                const category = docSnap.data();
                document.getElementById('categoryName').value = category.name;
                
                categoryForm.dataset.editId = categoryId;
            }
        } catch (error) {
            console.error('Error loading category:', error);
        }
    }

    // Delete Category
    async function deleteCategory(categoryId) {
        if (confirm('Er du sikker på at du vil slette denne kategorien?')) {
            try {
                const categoryRef = doc(window.firebaseDb, 'categories', categoryId);
                await deleteDoc(categoryRef);
                loadCategories();
            } catch (error) {
                console.error('Error deleting category:', error);
            }
        }
    }

    // Update Order Status
    async function updateOrderStatus(orderId) {
        const newStatus = prompt('Skriv inn ny status:');
        if (newStatus) {
            try {
                const orderRef = doc(window.firebaseDb, 'orders', orderId);
                await updateDoc(orderRef, {
                    status: newStatus,
                    updatedAt: serverTimestamp()
                });
                loadOrders();
            } catch (error) {
                console.error('Error updating order:', error);
            }
        }
    }

    // Load initial data
    loadProducts();
    loadCategories();
    loadOrders();
}

// Add Category
categoryForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    
    const name = document.getElementById('categoryName').value;

    try {
        const categoriesRef = collection(window.firebaseDb, 'categories');
        await addDoc(categoriesRef, {
            name,
            createdAt: serverTimestamp()
        });

        alert('Kategori ble lagt til!');
        categoryForm.reset();
        loadCategories();
    } catch (error) {
        console.error('Error adding category:', error);
        alert('Det oppstod en feil ved lagring av kategorien. Vennligst prøv igjen.');
    }
});

// Load Products
async function loadProducts() {
    try {
        const productsRef = collection(window.firebaseDb, 'products');
        const q = query(productsRef, orderBy('createdAt', 'desc'));
        const snapshot = await getDocs(q);
        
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
                    <button class="edit-btn" onclick="editProduct('${doc.id}')">Rediger</button>
                    <button class="delete-btn" onclick="deleteProduct('${doc.id}')">Slett</button>
                </div>
            `;
            productsGrid.appendChild(productCard);
        });
    } catch (error) {
        console.error('Error loading products:', error);
    }
}

// Load Categories
async function loadCategories() {
    try {
        const categoriesRef = collection(window.firebaseDb, 'categories');
        const q = query(categoriesRef, orderBy('createdAt', 'desc'));
        const snapshot = await getDocs(q);
        
        categoriesList.innerHTML = '';
        snapshot.forEach(doc => {
            const category = doc.data();
            const categoryCard = document.createElement('div');
            categoryCard.className = 'category-card';
            categoryCard.innerHTML = `
                <h3>${category.name}</h3>
                <div class="category-actions">
                    <button class="edit-btn" onclick="editCategory('${doc.id}')">Rediger</button>
                    <button class="delete-btn" onclick="deleteCategory('${doc.id}')">Slett</button>
                </div>
            `;
            categoriesList.appendChild(categoryCard);
        });
    } catch (error) {
        console.error('Error loading categories:', error);
    }
}

// Load Orders
async function loadOrders() {
    try {
        const ordersRef = collection(window.firebaseDb, 'orders');
        const q = query(ordersRef, orderBy('createdAt', 'desc'));
        const snapshot = await getDocs(q);
        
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
                    <button class="edit-btn" onclick="updateOrderStatus('${doc.id}')">Oppdater status</button>
                </div>
            `;
            ordersList.appendChild(orderItem);
        });
    } catch (error) {
        console.error('Error loading orders:', error);
    }
}

// Edit Product
async function editProduct(productId) {
    try {
        const docRef = doc(window.firebaseDb, 'products', productId);
        const docSnap = await getDoc(docRef);
        
        if (docSnap.exists()) {
            const product = docSnap.data();
            document.getElementById('productName').value = product.name;
            document.getElementById('productCategory').value = product.category;
            document.getElementById('productPrice').value = product.price;
            document.getElementById('productDescription').value = product.description;
            
            if (product.imageUrl) {
                imagePreview.innerHTML = `<img src="${product.imageUrl}" alt="Preview">`;
            }
            
            productForm.dataset.editId = productId;
            productFormContainer.style.display = 'block';
            document.getElementById('products').scrollIntoView();
        }
    } catch (error) {
        console.error('Error loading product:', error);
    }
}

// Delete Product
async function deleteProduct(productId) {
    if (confirm('Er du sikker på at du vil slette dette produktet?')) {
        try {
            const productRef = doc(window.firebaseDb, 'products', productId);
            await deleteDoc(productRef);
            loadProducts();
        } catch (error) {
            console.error('Error deleting product:', error);
        }
    }
}

// Edit Category
async function editCategory(categoryId) {
    try {
        const docRef = doc(window.firebaseDb, 'categories', categoryId);
        const docSnap = await getDoc(docRef);
        
        if (docSnap.exists()) {
            const category = docSnap.data();
            document.getElementById('categoryName').value = category.name;
            
            categoryForm.dataset.editId = categoryId;
        }
    } catch (error) {
        console.error('Error loading category:', error);
    }
}

// Delete Category
async function deleteCategory(categoryId) {
    if (confirm('Er du sikker på at du vil slette denne kategorien?')) {
        try {
            const categoryRef = doc(window.firebaseDb, 'categories', categoryId);
            await deleteDoc(categoryRef);
            loadCategories();
        } catch (error) {
            console.error('Error deleting category:', error);
        }
    }
}

// Update Order Status
async function updateOrderStatus(orderId) {
    const newStatus = prompt('Skriv inn ny status:');
    if (newStatus) {
        try {
            const orderRef = doc(window.firebaseDb, 'orders', orderId);
            await updateDoc(orderRef, {
                status: newStatus,
                updatedAt: serverTimestamp()
            });
            loadOrders();
        } catch (error) {
            console.error('Error updating order:', error);
        }
    }
} 