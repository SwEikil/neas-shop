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
            hideAllModals();
            if (productForm) {
                productForm.reset();
                delete productForm.dataset.editId;
            }
            if (imagePreview) {
                imagePreview.innerHTML = '';
            }
            productFormContainer.style.display = 'flex';
        });
    }

    if (addCategoryBtn) {
        addCategoryBtn.addEventListener('click', () => {
            hideAllModals();
            const categoryForm = document.getElementById('categoryForm');
            if (categoryForm) {
                categoryForm.reset();
                delete categoryForm.dataset.editId;
            }
            categoryFormContainer.style.display = 'flex';
        });
    }

    // Add handlers for cancel buttons
    cancelBtns.forEach(btn => {
        btn.addEventListener('click', (e) => {
            const form = e.target.closest('form');
            if (form) {
                form.reset();
            }
            hideAllModals();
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

    // Додаю обробник кліку для відкриття модального вікна з усіма зображеннями
    productsGrid.querySelectorAll('.product-item-img-wrapper img').forEach(img => {
        img.addEventListener('click', function(e) {
            e.stopPropagation();
            const productItem = img.closest('.product-item');
            const images = JSON.parse(productItem.dataset.images || '[]');
            showProductImagesModal(images);
        });
    });
}

// Handle product edit
async function handleProductEdit(event) {
    const productItem = event.target.closest('.product-item');
    const productId = productItem.dataset.id;
    console.log('productId for edit:', productId, typeof productId);

    // Отримуємо продукт з API
    let response = await fetch(`http://localhost:3000/api/products/${productId}`);
    if (!response.ok) {
        alert('Не вдалося завантажити продукт для редагування');
        return;
    }
    const product = await response.json();

    if (product) {
        const productForm = document.getElementById('productForm');
        if (productForm.elements.name) productForm.elements.name.value = product.name || '';
        if (productForm.elements.price) productForm.elements.price.value = product.price || '';
        
        // Оновлюємо вибір категорії
        if (productForm.elements.category) {
            const categorySelect = productForm.elements.category;
            const categoryIdInput = productForm.elements.categoryId;
            
            // Знаходимо опцію з відповідною назвою категорії
            const options = Array.from(categorySelect.options);
            const matchingOption = options.find(option => option.dataset.id === product.category);
            
            if (matchingOption) {
                categorySelect.value = matchingOption.value;
                categoryIdInput.value = matchingOption.dataset.id;
            }
        }
        
        if (productForm.elements.brand) productForm.elements.brand.value = product.brand || '';
        if (productForm.elements.description) productForm.elements.description.value = product.description || '';
        if (productForm.elements.model) productForm.elements.model.value = product.model || '';
        if (productForm.elements.stock) productForm.elements.stock.value = product.stock || '';
        if (productForm.elements.sku) productForm.elements.sku.value = product.sku || '';
        if (productForm.elements.features) productForm.elements.features.value = product.features || '';
        productForm.dataset.editId = productId;
        productForm.dataset.image = product.image || '';
        productForm.dataset.images = JSON.stringify(product.images || []);
        // Показуємо превʼю всіх зображень
        if (product.images && Array.isArray(product.images) && imagePreview) {
            imagePreview.innerHTML = product.images.map(img => `<img src="${img}" alt="${product.name}" style="max-width:60px;max-height:60px;margin:2px;">`).join('');
        } else if (imagePreview) {
            imagePreview.innerHTML = '';
        }
        productFormContainer.style.display = 'flex';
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
    // Визначаємо назву категорії для головної та підкатегорії
    let categoryName = '';
    const nameEl = categoryItem.querySelector('.category-name');
    if (nameEl) {
        categoryName = nameEl.textContent;
    } else {
        // Для головної категорії
        const labelEl = categoryItem.querySelector('.cat-label');
        if (labelEl) {
            // Вирізаємо стрілку, якщо є
            categoryName = labelEl.textContent.replace(/\s*[▶▼]$/, '').trim();
        }
    }
    // Populate the form for editing
    const categoryForm = document.getElementById('categoryForm');
    categoryForm.elements.name.value = categoryName;
    categoryForm.dataset.editId = categoryId;
    // Show the form container
    categoryFormContainer.style.display = 'flex';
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
            formData.set('model', form.elements.model.value);
            formData.set('stock', form.elements.stock.value);
            formData.set('sku', form.elements.sku.value);
            formData.set('features', form.elements.features.value);
            formData.set('createdAt', new Date().toISOString());
            
            // Використовуємо ID категорії замість назви
            const categoryId = form.elements.categoryId.value;
            formData.set('category', categoryId);
            
            const editId = form.dataset.editId;
            const method = editId ? 'PUT' : 'POST';
            const url = editId ? `http://localhost:3000/api/products/${editId}` : 'http://localhost:3000/api/products';
            // Зчитуємо всі зображення
            const imagesInput = form.elements.images;
            if (imagesInput && imagesInput.files && imagesInput.files.length > 0) {
                const files = Array.from(imagesInput.files);
                const readers = files.map(file => new Promise(resolve => {
                    const reader = new FileReader();
                    reader.onload = e => resolve(e.target.result);
                    reader.readAsDataURL(file);
                }));
                const imagesBase64 = await Promise.all(readers);
                formData.set('images', JSON.stringify(imagesBase64));
            } else if (editId && form.dataset.images) {
                // Якщо редагування і не вибрано нових зображень — залишаємо старі
                formData.set('images', form.dataset.images);
            }
            const response = await fetch(url, {
                method,
                headers: {
                  'Content-Type': 'application/json'
                },
                body: JSON.stringify(Object.fromEntries(formData))
            });
            if (!response.ok) throw new Error('Kunne ikke lagre produktet');
            alert(editId ? 'Produkt oppdatert!' : 'Produkt opprettet!');
            form.reset();
            delete form.dataset.editId;
            hideAllModals();
            await loadProducts();
        } else if (formType === 'categoryForm') {
            const categoryData = {
                name: formData.get('name'),
                parentId: formData.get('parentId') || null,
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
                categoryData.id = Date.now().toString();
                categoryData.createdAt = new Date().toISOString();
                categoryData.createdBy = UserManager.getCurrentUser().email;
                categories.push(categoryData);
                alert('Kategori opprettet');
            }
            localStorage.setItem(STORAGE_KEYS.CATEGORIES, JSON.stringify(categories));
            form.reset();
            delete form.dataset.editId;
            hideAllModals();
            categoryFormContainer.style.display = 'none';
            await loadCategories();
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

        // ОТРИМУЄМО ПРОДУКТИ З API, а не з localStorage!
        let response = await fetch('http://localhost:3000/api/products');
        let products = await response.json();
        if (!Array.isArray(products)) products = [];

        // (опціонально) зберігаємо у localStorage
        localStorage.setItem(STORAGE_KEYS.PRODUCTS, JSON.stringify(products));

        let categories = JSON.parse(localStorage.getItem(STORAGE_KEYS.CATEGORIES) || '[]');
        if (!Array.isArray(categories)) categories = [];

        // Update category select in product form
        const categorySelect = document.getElementById('productCategory');
        if (categorySelect) {
            categorySelect.innerHTML = `
                <option value="">Velg kategori</option>
                ${categories.map(cat => `<option value="${cat.name}" data-id="${cat.id}">${cat.name}</option>`).join('')}
            `;
            
            // Додаємо обробник зміни категорії
            categorySelect.addEventListener('change', function() {
                const selectedOption = this.options[this.selectedIndex];
                const categoryId = selectedOption.dataset.id;
                document.getElementById('productCategoryId').value = categoryId;
            });
        }

        // Render products grid
        if (productsGrid) {
            if (products.length === 0) {
                productsGrid.innerHTML = '<div class="no-items">Ingen produkter lagt til ennå</div>';
            } else {
                productsGrid.innerHTML = products.map(product => `
                    <div class="product-item" data-id="${typeof product._id === 'object' ? product._id.$oid : product._id || product.id}" data-images='${JSON.stringify(product.images || [])}'>
                        <div class="product-item-img-wrapper">
                            <img src="${(product.images && product.images[0]) || product.image || '../img/placeholder.jpg'}" alt="${product.name}">
                        </div>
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
        // Рендер категорій з підкатегоріями
        if (categoriesList) {
            if (categories.length === 0) {
                categoriesList.innerHTML = '<div class="no-items">Ingen kategorier lagt til ennå</div>';
            } else {
                // Основні категорії
                const mainCats = categories.filter(cat => !cat.parentId);
                // Підкатегорії
                const subCats = categories.filter(cat => cat.parentId);
                categoriesList.innerHTML = mainCats.map(main => {
                    const subs = subCats.filter(sub => sub.parentId === main.id);
                    const hasSubs = subs.length > 0;
                    const arrow = hasSubs ? '<span class="cat-arrow" style="margin-left:8px;cursor:pointer;user-select:none;vertical-align:middle;">&#9654;</span>' : '';
                    return `
                        <div class="category-item main-cat" data-id="${main.id}" style="font-weight:600;cursor:${hasSubs ? 'pointer' : 'default'};">
                            <div class="category-id" style="font-size:0.85em;color:#888;margin-right:10px;">ID: ${main.id}</div>
                            <span class="cat-label" style="display:inline-block;margin-right:16px;">${main.name}${arrow}</span>
                            <div class="category-actions">
                                <button class="edit-category-btn">Rediger</button>
                                <button class="delete-category-btn">Slett</button>
                            </div>
                        </div>
                        <div class="subcats" data-parent="${main.id}" style="display:none;">
                            ${subs.map(sub => `
                                <div class="category-item" data-id="${sub.id}" style="margin-left:32px;opacity:0.8;">
                                    <div class="category-id" style="font-size:0.8em;color:#aaa;margin-right:10px;">ID: ${sub.id}</div>
                                    <span class="category-name">${sub.name}</span>
                                    <div class="category-actions">
                                        <button class="edit-category-btn">Rediger</button>
                                        <button class="delete-category-btn">Slett</button>
                                    </div>
                                </div>
                            `).join('')}
                        </div>
                    `;
                }).join('');
                // Додаю логіку розгортання підкатегорій
                categoriesList.querySelectorAll('.main-cat').forEach(mainCat => {
                    const id = mainCat.dataset.id;
                    const arrow = mainCat.querySelector('.cat-arrow');
                    const subcats = categoriesList.querySelector(`.subcats[data-parent="${id}"]`);
                    if (arrow && subcats) {
                        arrow.onclick = (e) => {
                            e.stopPropagation();
                            const isOpen = subcats.style.display === 'block';
                            subcats.style.display = isOpen ? 'none' : 'block';
                            arrow.innerHTML = isOpen ? '&#9654;' : '&#9660;';
                        };
                        // Також клік по всій категорії (крім кнопок)
                        mainCat.addEventListener('click', e => {
                            if (e.target.classList.contains('edit-category-btn') || e.target.classList.contains('delete-category-btn')) return;
                            arrow.onclick(e);
                        });
                    }
                });
            }
        }
        // Update parent category select (тільки основні)
        const parentSelect = document.getElementById('categoryParent');
        if (parentSelect) {
            parentSelect.innerHTML = `
                <option value="">Ingen</option>
                ${categories.filter(cat => !cat.parentId).map(cat => `<option value="${cat.id}">${cat.name}</option>`).join('')}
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

function hideAllModals() {
    document.querySelectorAll('.product-form-container, .category-form-container').forEach(el => {
        el.style.display = 'none';
    });
}

// Додаю функцію showProductImagesModal
function showProductImagesModal(images) {
    let modal = document.getElementById('productImagesModal');
    if (!modal) {
        modal = document.createElement('div');
        modal.id = 'productImagesModal';
        modal.style.position = 'fixed';
        modal.style.top = '0';
        modal.style.left = '0';
        modal.style.width = '100vw';
        modal.style.height = '100vh';
        modal.style.background = 'rgba(0,0,0,0.7)';
        modal.style.display = 'flex';
        modal.style.alignItems = 'center';
        modal.style.justifyContent = 'center';
        modal.style.zIndex = '9999';
        modal.innerHTML = '<div id="productImagesSlider" style="background:#fff;padding:24px;border-radius:16px;max-width:90vw;max-height:90vh;display:flex;flex-direction:column;align-items:center;position:relative;"></div>';
        document.body.appendChild(modal);
        modal.addEventListener('click', e => {
            if (e.target === modal) modal.remove();
        });
    }
    const slider = modal.querySelector('#productImagesSlider');
    let current = 0;
    function renderSlider() {
        slider.innerHTML = `
            <img src="${images[current]}" alt="Bilde" style="max-width:70vw;max-height:60vh;border-radius:12px;box-shadow:0 2px 12px #0002;">
            <div style="margin-top:12px;display:flex;gap:8px;align-items:center;">
                <button id="prevImg" style="font-size:2rem;">&#8592;</button>
                <span style="font-size:1.1rem;">${current+1} / ${images.length}</span>
                <button id="nextImg" style="font-size:2rem;">&#8594;</button>
            </div>
            <button id="closeImgModal" style="position:absolute;top:8px;right:8px;font-size:2rem;background:none;border:none;">&times;</button>
        `;
        slider.querySelector('#prevImg').onclick = () => { current = (current-1+images.length)%images.length; renderSlider(); };
        slider.querySelector('#nextImg').onclick = () => { current = (current+1)%images.length; renderSlider(); };
        slider.querySelector('#closeImgModal').onclick = () => { modal.remove(); };
    }
    renderSlider();
    modal.style.display = 'flex';
} 