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
let usersList;
let imagePreview;
let productForm;
let productFormContainer;
let categoryFormContainer;
let userFormContainer;
let isAdminPanelInitialized = false;

// Глобальні змінні для пошуку та фільтрації замовлень
let allOrders = []; // Зберігатиме всі замовлення для пошуку
let filteredOrders = []; // Зберігатиме відфільтровані замовлення

// Глобальні змінні для пошуку та фільтрації користувачів
let allUsers = []; // Зберігатиме всіх користувачів для пошуку
let filteredUsers = []; // Зберігатиме відфільтрованих користувачів

// Object to define category-specific fields
const CATEGORY_SPECIFIC_FIELDS = {
    // Mobile phones category
    '1': [
        { 
            title: 'Mobilspesifikasjoner',
            fields: [
                { name: 'screenSize', label: 'Skjermstørrelse (tommer)', type: 'text', placeholder: 'f.eks. 6.1' },
                { name: 'processor', label: 'Prosessor', type: 'text', placeholder: 'f.eks. Apple A15 Bionic' },
                { name: 'ram', label: 'RAM', type: 'text', placeholder: 'f.eks. 4 GB' },
                { name: 'storage', label: 'Lagring', type: 'text', placeholder: 'f.eks. 128 GB' },
                { name: 'camera', label: 'Kamera', type: 'text', placeholder: 'f.eks. 12 MP + 12 MP' },
                { name: 'battery', label: 'Batteri', type: 'text', placeholder: 'f.eks. 3000 mAh' },
                { name: 'operatingSystem', label: 'Operativsystem', type: 'text', placeholder: 'f.eks. iOS 16' },
                { name: 'color', label: 'Farge', type: 'text', placeholder: 'f.eks. Svart, Hvit, Blå' }
            ]
        }
    ],
    // PC & datautstyr category
    '2': [
        {
            title: 'PC-spesifikasjoner',
            fields: [
                { name: 'processorType', label: 'Prosessortype', type: 'text', placeholder: 'f.eks. Intel Core i7' },
                { name: 'processorSpeed', label: 'Prosessorhastighet', type: 'text', placeholder: 'f.eks. 3.2 GHz' },
                { name: 'ramSize', label: 'RAM-størrelse', type: 'text', placeholder: 'f.eks. 16 GB' },
                { name: 'storageType', label: 'Lagringstype', type: 'text', placeholder: 'f.eks. SSD, HDD' },
                { name: 'storageCapacity', label: 'Lagringskapasitet', type: 'text', placeholder: 'f.eks. 512 GB' },
                { name: 'graphicsCard', label: 'Grafikkort', type: 'text', placeholder: 'f.eks. NVIDIA GeForce RTX 3060' },
                { name: 'screenSize', label: 'Skjermstørrelse', type: 'text', placeholder: 'f.eks. 15.6 tommer' },
                { name: 'operatingSystem', label: 'Operativsystem', type: 'text', placeholder: 'f.eks. Windows 11' },
                { name: 'weight', label: 'Vekt', type: 'text', placeholder: 'f.eks. 1.8 kg' }
            ]
        }
    ],
    // TV, lyd og smarte hjem category
    '3': [
        {
            title: 'TV-spesifikasjoner',
            fields: [
                { name: 'screenSize', label: 'Skjermstørrelse', type: 'text', placeholder: 'f.eks. 55 tommer' },
                { name: 'resolution', label: 'Oppløsning', type: 'text', placeholder: 'f.eks. 4K (3840 x 2160)' },
                { name: 'tvType', label: 'TV-type', type: 'text', placeholder: 'f.eks. LED, OLED, QLED' },
                { name: 'smartFeatures', label: 'Smart-funksjoner', type: 'text', placeholder: 'f.eks. Android TV, webOS' },
                { name: 'refreshRate', label: 'Oppdateringsfrekvens', type: 'text', placeholder: 'f.eks. 120 Hz' },
                { name: 'hdmiPorts', label: 'HDMI-porter', type: 'number', placeholder: 'f.eks. 4' },
                { name: 'usbPorts', label: 'USB-porter', type: 'number', placeholder: 'f.eks. 2' },
                { name: 'dimensions', label: 'Dimensjoner', type: 'text', placeholder: 'f.eks. 123 x 70 x 5.8 cm' }
            ]
        }
    ],
    // Gaming category
    '4': [
        {
            title: 'Gaming-spesifikasjoner',
            fields: [
                { name: 'platform', label: 'Plattform', type: 'text', placeholder: 'f.eks. PlayStation 5, PC, Xbox Series X' },
                { name: 'genre', label: 'Sjanger', type: 'text', placeholder: 'f.eks. Action, RPG, Strategi' },
                { name: 'ageRating', label: 'Aldersgrense', type: 'text', placeholder: 'f.eks. PEGI 18' },
                { name: 'multiplayer', label: 'Flerspiller', type: 'text', placeholder: 'f.eks. Ja (online, lokalt)' },
                { name: 'languages', label: 'Språk', type: 'text', placeholder: 'f.eks. Engelsk, Norsk' },
                { name: 'releaseDate', label: 'Utgivelsesdato', type: 'date' },
                { name: 'developer', label: 'Utvikler', type: 'text', placeholder: 'f.eks. Ubisoft, EA' }
            ]
        },
        {
            title: 'Gaming-utstyr spesifikasjoner',
            fields: [
                { name: 'compatibility', label: 'Kompatibilitet', type: 'text', placeholder: 'f.eks. PS5, Xbox, PC' },
                { name: 'connectivity', label: 'Tilkobling', type: 'text', placeholder: 'f.eks. Bluetooth, 2.4 GHz, Kabel' },
                { name: 'batteryLife', label: 'Batterilevetid', type: 'text', placeholder: 'f.eks. 40 timer' }
            ]
        }
    ],
    // PC-komponenter category
    '5': [
        {
            title: 'PC-komponent spesifikasjoner',
            fields: [
                { name: 'componentType', label: 'Komponenttype', type: 'text', placeholder: 'f.eks. CPU, GPU, RAM, SSD' },
                { name: 'compatibility', label: 'Kompatibilitet', type: 'text', placeholder: 'f.eks. AMD AM4, Intel LGA 1200' },
                { name: 'performance', label: 'Ytelse', type: 'text', placeholder: 'f.eks. 4.8 GHz, 3200 MHz, 7200 RPM' },
                { name: 'powerConsumption', label: 'Strømforbruk', type: 'text', placeholder: 'f.eks. 65W, 150W' },
                { name: 'dimensions', label: 'Dimensjoner', type: 'text', placeholder: 'f.eks. 30 x 10 x 5 cm' },
                { name: 'warranty', label: 'Garanti', type: 'text', placeholder: 'f.eks. 5 år' }
            ]
        }
    ]
};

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
        window.location.href = '../maine.html';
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
    usersList = document.querySelector('.users-list');
    imagePreview = document.querySelector('.image-preview');
    productForm = document.getElementById('productForm');
    productFormContainer = document.querySelector('.product-form-container');
    categoryFormContainer = document.querySelector('.category-form-container');
    userFormContainer = document.querySelector('.user-form-container');
    
    console.log('DOM elements initialized:', {
        productsGrid: !!productsGrid,
        categoriesList: !!categoriesList,
        ordersList: !!ordersList,
        usersList: !!usersList,
        imagePreview: !!imagePreview,
        productForm: !!productForm,
        productFormContainer: !!productFormContainer,
        categoryFormContainer: !!categoryFormContainer,
        userFormContainer: !!userFormContainer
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
    const addUserBtn = document.querySelector('.add-user-btn');
    const cancelBtns = document.querySelectorAll('.cancel-btn');

    if (addProductBtn) {
        addProductBtn.addEventListener('click', async () => {
            hideAllModals();
            if (productForm) {
                productForm.reset();
                delete productForm.dataset.editId;
            }
            if (imagePreview) {
                imagePreview.innerHTML = '';
            }
            
            // Make sure categories are loaded before showing the form
            await loadCategories();
            
            // Update category select in the product form
            const categorySelect = document.getElementById('productCategory');
            const categories = JSON.parse(localStorage.getItem(STORAGE_KEYS.CATEGORIES) || '[]');
            
            if (categorySelect && categories.length > 0) {
                categorySelect.innerHTML = `
                    <option value="">Velg kategori</option>
                    ${categories.map(cat => `<option value="${cat.name}" data-id="${cat.id}">${cat.name}</option>`).join('')}
                `;
                
                // Reset the hidden category ID field
                document.getElementById('productCategoryId').value = '';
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
    
    if (addUserBtn) {
        addUserBtn.addEventListener('click', () => {
            hideAllModals();
            const userForm = document.getElementById('userForm');
            if (userForm) {
                userForm.reset();
                delete userForm.dataset.editId;
            }
            userFormContainer.style.display = 'flex';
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
    loadUsers();

    // Додаю обробник кліку для відкриття модального вікна з усіма зображеннями
    productsGrid.querySelectorAll('.product-item-img-wrapper img').forEach(img => {
        img.addEventListener('click', function(e) {
            e.stopPropagation();
            const productItem = img.closest('.product-item');
            const images = JSON.parse(productItem.dataset.images || '[]');
            showProductImagesModal(images);
        });
    });

    // Add category change event handler
    const categorySelect = document.getElementById('productCategory');
    if (categorySelect) {
        categorySelect.addEventListener('change', function() {
            const selectedOption = this.options[this.selectedIndex];
            const categoryId = selectedOption.dataset.id || '';
            document.getElementById('productCategoryId').value = categoryId;
            console.log('Category selected:', selectedOption.value, 'ID:', categoryId);
            
            // Update dynamic fields based on category
            updateCategorySpecificFields(categoryId);
        });
    }
}

// Function to update dynamic fields based on selected category
function updateCategorySpecificFields(categoryId) {
    const fieldsContainer = document.getElementById('categorySpecificFields');
    if (!fieldsContainer) return;
    
    // Clear existing fields
    fieldsContainer.innerHTML = '';
    
    // If no category selected or category has no specific fields, return
    if (!categoryId || !CATEGORY_SPECIFIC_FIELDS[categoryId]) {
        return;
    }
    
    // Get field groups for the selected category
    const fieldGroups = CATEGORY_SPECIFIC_FIELDS[categoryId];
    
    // Create and append fields for each group
    fieldGroups.forEach(group => {
        // Create group container
        const groupContainer = document.createElement('div');
        groupContainer.className = 'field-group';
        
        // Add title
        const title = document.createElement('h4');
        title.textContent = group.title;
        groupContainer.appendChild(title);
        
        // Create specs grid for the fields
        const specsGrid = document.createElement('div');
        specsGrid.className = 'specs-grid';
        
        // Add fields to grid
        group.fields.forEach(field => {
            const formGroup = document.createElement('div');
            formGroup.className = 'form-group';
            
            const label = document.createElement('label');
            label.setAttribute('for', `product${field.name.charAt(0).toUpperCase() + field.name.slice(1)}`);
            label.textContent = field.label;
            
            let input;
            if (field.type === 'textarea') {
                input = document.createElement('textarea');
            } else {
                input = document.createElement('input');
                input.type = field.type || 'text';
            }
            
            input.id = `product${field.name.charAt(0).toUpperCase() + field.name.slice(1)}`;
            input.name = field.name;
            
            if (field.placeholder) {
                input.placeholder = field.placeholder;
            }
            
            if (field.required) {
                input.required = true;
                label.innerHTML += ' <span class="required">*</span>';
            }
            
            formGroup.appendChild(label);
            formGroup.appendChild(input);
            specsGrid.appendChild(formGroup);
        });
        
        groupContainer.appendChild(specsGrid);
        fieldsContainer.appendChild(groupContainer);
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
                
                // Update category-specific fields
                updateCategorySpecificFields(matchingOption.dataset.id);
                
                // Fill in category-specific data if it exists
                if (product.categorySpecificData) {
                    for (const [key, value] of Object.entries(product.categorySpecificData)) {
                        const input = productForm.elements[key];
                        if (input) {
                            input.value = value;
                        }
                    }
                }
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
            
            // Get category ID from the hidden field
            const categoryId = form.elements.categoryId.value;
            
            // Check if category ID exists
            if (!categoryId) {
                alert('Vennligst velg en kategori');
                return;
            }
            
            formData.set('category', categoryId);
            console.log('Submitting product with category ID:', categoryId);
            
            // Collect category-specific fields
            const categorySpecificData = {};
            if (CATEGORY_SPECIFIC_FIELDS[categoryId]) {
                CATEGORY_SPECIFIC_FIELDS[categoryId].forEach(group => {
                    group.fields.forEach(field => {
                        const element = form.elements[field.name];
                        if (element && element.value) {
                            categorySpecificData[field.name] = element.value;
                        }
                    });
                });
            }
            
            // Add category specific data to formData
            if (Object.keys(categorySpecificData).length > 0) {
                formData.set('categorySpecificData', JSON.stringify(categorySpecificData));
            }
            
            const editId = form.dataset.editId;
            const method = editId ? 'PUT' : 'POST';
            const url = editId ? `http://localhost:3000/api/products/${editId}` : 'http://localhost:3000/api/products';
            
            // Зчитуємо всі зображення
            const imagesInput = form.elements.images;
            if (imagesInput && imagesInput.files && imagesInput.files.length > 0) {
                const files = imagesInput.files;
                const readers = [];
                
                for (let i = 0; i < files.length; i++) {
                    readers.push(
                        new Promise((resolve, reject) => {
                            const reader = new FileReader();
                            reader.onload = e => resolve(e.target.result);
                            reader.onerror = e => reject(e);
                            reader.readAsDataURL(files[i]);
                        })
                    );
                }
                
                try {
                    const imagesBase64 = await Promise.all(readers);
                    formData.set('images', JSON.stringify(imagesBase64));
                } catch (e) {
                    console.error('Error reading image files:', e);
                    alert('Error processing images. Please try again.');
                    return;
                }
            } else if (editId && form.dataset.images) {
                // Якщо редагування і не вибрано нових зображень — залишаємо старі
                formData.set('images', form.dataset.images);
            }
            
            // Підготовка даних для відправки на сервер
            const jsonData = {};
            formData.forEach((value, key) => {
                jsonData[key] = value;
            });
            
            // Якщо є зображення, перетворюємо їх з рядка в масив
            if (jsonData.images && typeof jsonData.images === 'string' && jsonData.images.startsWith('[')) {
                try {
                    jsonData.images = JSON.parse(jsonData.images);
                } catch (e) {
                    console.error('Error parsing images JSON:', e);
                }
            }
            
            // Parse categorySpecificData if it exists
            if (jsonData.categorySpecificData && typeof jsonData.categorySpecificData === 'string') {
                try {
                    jsonData.categorySpecificData = JSON.parse(jsonData.categorySpecificData);
                } catch (e) {
                    console.error('Error parsing categorySpecificData JSON:', e);
                }
            }
            
            const response = await fetch(url, {
                method,
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(jsonData)
            });
            
            if (!response.ok) throw new Error('Kunne ikke lagre produktet');
            alert(editId ? 'Produkt oppdatert!' : 'Produkt opprettet!');
            form.reset();
            delete form.dataset.editId;
            hideAllModals();
            await loadProducts();
            
            // After successfully adding/updating a product, update the corresponding category page if it exists
            createOrUpdateCategoryPage(categoryId);
            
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
        } else if (formType === 'userForm') {
            const userData = {
                firstname: formData.get('firstname'),
                lastname: formData.get('lastname'),
                email: formData.get('email'),
                phone: formData.get('phone'),
                isAdmin: formData.get('isAdmin') === 'on',
                updatedAt: new Date().toISOString(),
                updatedBy: UserManager.getCurrentUser().email
            };
            
            // Перевіряємо, чи це редагування існуючого користувача
            const isEditing = !!form.dataset.editEmail;
            
            if (isEditing) {
                const originalEmail = form.dataset.editEmail;
                
                // Якщо email змінився, перевіряємо, чи новий email не зайнятий
                if (originalEmail !== userData.email) {
                    const emailExists = allUsers.some(user => user.email === userData.email);
                    if (emailExists) {
                        alert('En bruker med denne e-postadressen eksisterer allerede');
                        return;
                    }
                }
                
                // Оновлюємо користувача в localStorage
                let userUpdated = false;
                
                // Шукаємо користувача в різних ключах localStorage
                const userKeys = Object.keys(localStorage).filter(key => 
                    key.startsWith('user_') || 
                    key === 'neas_users' || 
                    key === 'users'
                );
                
                userKeys.forEach(key => {
                    try {
                        const data = JSON.parse(localStorage.getItem(key) || '[]');
                        
                        // Якщо дані - масив користувачів
                        if (Array.isArray(data)) {
                            const userIndex = data.findIndex(user => user && user.email === originalEmail);
                            if (userIndex !== -1) {
                                // Зберігаємо пароль, якщо новий не введено
                                if (!formData.get('password')) {
                                    userData.password = data[userIndex].password;
                                } else {
                                    userData.password = formData.get('password');
                                }
                                
                                // Зберігаємо інші поля, які могли бути в оригінальному об'єкті
                                userData.createdAt = data[userIndex].createdAt;
                                userData.createdBy = data[userIndex].createdBy;
                                
                                // Оновлюємо користувача
                                data[userIndex] = { ...data[userIndex], ...userData };
                                localStorage.setItem(key, JSON.stringify(data));
                                userUpdated = true;
                            }
                        } 
                        // Якщо дані - окремий користувач
                        else if (data && data.email === originalEmail) {
                            // Зберігаємо пароль, якщо новий не введено
                            if (!formData.get('password')) {
                                userData.password = data.password;
                            } else {
                                userData.password = formData.get('password');
                            }
                            
                            // Зберігаємо інші поля, які могли бути в оригінальному об'єкті
                            userData.createdAt = data.createdAt;
                            userData.createdBy = data.createdBy;
                            
                            // Оновлюємо користувача
                            localStorage.setItem(key, JSON.stringify({ ...data, ...userData }));
                            userUpdated = true;
                        }
                    } catch (e) {
                        console.error(`Error updating user data in ${key}:`, e);
                    }
                });
                
                if (userUpdated) {
                    alert('Bruker oppdatert!');
                } else {
                    alert('Kunne ikke finne brukeren');
                }
            } else {
                // Новий користувач
                // Перевіряємо, чи користувач з таким email вже існує
                const userExists = allUsers.some(user => user.email === userData.email);
                if (userExists) {
                    alert('En bruker med denne e-postadressen eksisterer allerede');
                    return;
                }
                
                // Додаємо пароль для нового користувача
                userData.password = formData.get('password');
                userData.createdAt = new Date().toISOString();
                userData.createdBy = UserManager.getCurrentUser().email;
                
                // Зберігаємо користувача в localStorage
                const usersKey = 'neas_users';
                const existingUsers = JSON.parse(localStorage.getItem(usersKey) || '[]');
                existingUsers.push(userData);
                localStorage.setItem(usersKey, JSON.stringify(existingUsers));
                
                alert('Bruker opprettet!');
            }
            
            form.reset();
            delete form.dataset.editEmail;
            hideAllModals();
            await loadUsers();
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
                const categoryId = selectedOption.dataset.id || '';
                document.getElementById('productCategoryId').value = categoryId;
                console.log('Category selected:', selectedOption.value, 'ID:', categoryId);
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
    if (!ordersList) return;
    
    try {
        // Отримуємо всі ключі з localStorage
        const allKeys = Object.keys(localStorage);
        
        // Фільтруємо ключі, які починаються з "orders_" (це ключі замовлень користувачів)
        const orderKeys = allKeys.filter(key => key.startsWith('orders_'));
        
        allOrders = []; // Очищуємо масив всіх замовлень
        
        // Збираємо всі замовлення з різних користувачів
        orderKeys.forEach(key => {
            const userId = key.replace('orders_', '');
            const userOrders = JSON.parse(localStorage.getItem(key) || '[]');
            
            // Додаємо інформацію про користувача до кожного замовлення
            userOrders.forEach(order => {
                order.userId = userId;
                allOrders.push(order);
            });
        });
        
        // Сортуємо замовлення за датою (найновіші спочатку)
        allOrders.sort((a, b) => new Date(b.date) - new Date(a.date));
        
        // Ініціалізуємо відфільтровані замовлення всіма замовленнями
        filteredOrders = [...allOrders];
        
        // Рендеримо замовлення
        renderOrders();
        
        // Ініціалізуємо обробники подій для пошуку
        initOrderSearchHandlers();
        
        // Оновлюємо статистику на дашборді
        const statOrders = document.getElementById('statOrders');
        if (statOrders) {
            statOrders.textContent = allOrders.length;
        }
    } catch (error) {
        console.error('Error loading orders:', error);
        ordersList.innerHTML = `<div class="error">Error loading orders: ${error.message}</div>`;
    }
}

// Функція для рендерингу замовлень
function renderOrders() {
    if (!ordersList) return;
    
    if (filteredOrders.length === 0) {
        ordersList.innerHTML = '<div class="no-items">Ingen bestillinger funnet</div>';
    } else {
        // Відображаємо замовлення
        ordersList.innerHTML = filteredOrders.map(order => {
            // Форматуємо дату
            const orderDate = new Date(order.date);
            const formattedDate = orderDate.toLocaleDateString('no-NO', { 
                year: 'numeric', 
                month: 'short', 
                day: 'numeric',
                hour: '2-digit',
                minute: '2-digit'
            });
            
            // Отримуємо інформацію про користувача
            const customer = order.customer || {};
            
            // Формуємо список товарів
            const itemsList = order.items.map(item => 
                `<div class="order-item">
                    <img src="${item.image}" alt="${item.name}" class="order-item-image">
                    <div class="order-item-details">
                        <span class="order-item-name">${item.name}</span>
                        <span class="order-item-quantity">Antall: ${item.quantity}</span>
                        <span class="order-item-price">${(item.price * item.quantity).toFixed(2).replace('.', ',')} kr</span>
                    </div>
                </div>`
            ).join('');
            
            // Визначаємо, чи можна скасувати замовлення (тільки якщо статус не "Kansellert")
            const canCancel = order.status !== 'Kansellert';
            // Визначаємо, чи можна відновити замовлення (тільки якщо статус "Kansellert")
            const canRestore = order.status === 'Kansellert';
            
            // Формуємо HTML для замовлення
            return `
                <div class="order-card" data-id="${order.id}">
                    <div class="order-header">
                        <div class="order-info">
                            <input type="checkbox" class="order-select-checkbox" data-order-id="${order.id}" ${canCancel ? '' : 'disabled'}>
                            <span class="order-id">Bestillingsnr: ${order.id}</span>
                            <span class="order-date">${formattedDate}</span>
                            <span class="order-status ${order.status.toLowerCase()}">${order.status}</span>
                        </div>
                        <div class="order-customer">
                            <span class="customer-name">${customer.firstname || ''} ${customer.lastname || ''}</span>
                            <span class="customer-email">${customer.email || ''}</span>
                            <span class="customer-phone">${customer.phone || ''}</span>
                        </div>
                        <div class="order-total">
                            <span class="total-label">Totalt:</span>
                            <span class="total-amount">${order.total.toFixed(2).replace('.', ',')} kr</span>
                        </div>
                    </div>
                    <div class="order-details">
                        <h4>Bestillingsdetaljer</h4>
                        <div class="order-items-list">
                            ${itemsList}
                        </div>
                        <div class="order-address">
                            <h4>Leveringsadresse</h4>
                            <p>${customer.address || ''}</p>
                            <p>${customer.postal || ''} ${customer.city || ''}</p>
                        </div>
                        <div class="order-actions">
                            <select class="order-status-select" data-order-id="${order.id}">
                                <option value="Behandles" ${order.status === 'Behandles' ? 'selected' : ''}>Behandles</option>
                                <option value="Sendt" ${order.status === 'Sendt' ? 'selected' : ''}>Sendt</option>
                                <option value="Levert" ${order.status === 'Levert' ? 'selected' : ''}>Levert</option>
                                <option value="Kansellert" ${order.status === 'Kansellert' ? 'selected' : ''}>Kansellert</option>
                            </select>
                            <button class="update-order-btn" data-order-id="${order.id}">Oppdater status</button>
                            ${canCancel ? `<button class="cancel-order-btn" data-order-id="${order.id}">Avbryt bestilling</button>` : ''}
                            ${canRestore ? `<button class="restore-order-btn" data-order-id="${order.id}">Gjenopprett bestilling</button>` : ''}
                        </div>
                    </div>
                </div>
            `;
        }).join('');
        
        // Додаємо обробники подій для кнопок оновлення статусу
        ordersList.querySelectorAll('.update-order-btn').forEach(btn => {
            btn.addEventListener('click', updateOrderStatus);
        });
        
        // Додаємо обробники подій для кнопок скасування замовлення
        ordersList.querySelectorAll('.cancel-order-btn').forEach(btn => {
            btn.addEventListener('click', cancelOrder);
        });
        
        // Додаємо обробники подій для кнопок відновлення замовлення
        ordersList.querySelectorAll('.restore-order-btn').forEach(btn => {
            btn.addEventListener('click', restoreOrder);
        });
        
        // Додаємо обробники для розгортання/згортання деталей замовлення
        ordersList.querySelectorAll('.order-header').forEach(header => {
            header.addEventListener('click', function(e) {
                // Ігноруємо клік на чекбоксі
                if (e.target.classList.contains('order-select-checkbox')) {
                    e.stopPropagation();
                    return;
                }
                toggleOrderDetails(e);
            });
        });
        
        // Ініціалізуємо функціонал масових дій
        initBulkActions();
    }
}

// Ініціалізація обробників подій для пошуку
function initOrderSearchHandlers() {
    const searchInput = document.getElementById('orderSearchInput');
    const searchType = document.getElementById('orderSearchType');
    const searchBtn = document.getElementById('orderSearchBtn');
    const resetBtn = document.getElementById('orderResetBtn');
    const statusFilters = document.querySelectorAll('.status-filter');
    const sortSelect = document.getElementById('orderSortBy');
    const exportBtn = document.getElementById('exportOrdersBtn');
    
    if (!searchInput || !searchType || !searchBtn || !resetBtn) return;
    
    // Функція пошуку
    const searchOrders = () => {
        const query = searchInput.value.trim().toLowerCase();
        const type = searchType.value;
        
        // Отримуємо вибрані статуси
        const selectedStatuses = Array.from(statusFilters)
            .filter(checkbox => checkbox.checked)
            .map(checkbox => checkbox.value);
        
        // Спочатку фільтруємо за статусом
        filteredOrders = allOrders.filter(order => 
            selectedStatuses.includes(order.status)
        );
        
        // Якщо є пошуковий запит, фільтруємо далі
        if (query) {
            filteredOrders = filteredOrders.filter(order => {
                const customer = order.customer || {};
                
                switch (type) {
                    case 'id':
                        return order.id.toLowerCase().includes(query);
                    case 'name':
                        const customerName = `${customer.firstname || ''} ${customer.lastname || ''}`.toLowerCase();
                        return customerName.includes(query);
                    case 'email':
                        return (customer.email || '').toLowerCase().includes(query);
                    case 'phone':
                        return (customer.phone || '').toLowerCase().includes(query);
                    case 'status':
                        return order.status.toLowerCase().includes(query);
                    case 'all':
                    default:
                        // Шукаємо у всіх полях
                        const fullName = `${customer.firstname || ''} ${customer.lastname || ''}`.toLowerCase();
                        const email = (customer.email || '').toLowerCase();
                        const phone = (customer.phone || '').toLowerCase();
                        const orderId = order.id.toLowerCase();
                        const status = order.status.toLowerCase();
                        const address = (customer.address || '').toLowerCase();
                        const city = (customer.city || '').toLowerCase();
                        
                        return fullName.includes(query) || 
                               email.includes(query) || 
                               phone.includes(query) || 
                               orderId.includes(query) || 
                               status.includes(query) || 
                               address.includes(query) || 
                               city.includes(query);
                }
            });
        }
        
        // Сортуємо замовлення
        sortOrders();
        
        // Рендеримо відфільтровані замовлення
        renderOrders();
    };
    
    // Функція для сортування замовлень
    const sortOrders = () => {
        if (!sortSelect) return;
        
        const sortValue = sortSelect.value;
        
        switch (sortValue) {
            case 'date-desc':
                filteredOrders.sort((a, b) => new Date(b.date) - new Date(a.date));
                break;
            case 'date-asc':
                filteredOrders.sort((a, b) => new Date(a.date) - new Date(b.date));
                break;
            case 'total-desc':
                filteredOrders.sort((a, b) => b.total - a.total);
                break;
            case 'total-asc':
                filteredOrders.sort((a, b) => a.total - b.total);
                break;
            case 'name-asc':
                filteredOrders.sort((a, b) => {
                    const nameA = `${(a.customer?.firstname || '')} ${(a.customer?.lastname || '')}`.trim().toLowerCase();
                    const nameB = `${(b.customer?.firstname || '')} ${(b.customer?.lastname || '')}`.trim().toLowerCase();
                    return nameA.localeCompare(nameB);
                });
                break;
            case 'name-desc':
                filteredOrders.sort((a, b) => {
                    const nameA = `${(a.customer?.firstname || '')} ${(a.customer?.lastname || '')}`.trim().toLowerCase();
                    const nameB = `${(b.customer?.firstname || '')} ${(b.customer?.lastname || '')}`.trim().toLowerCase();
                    return nameB.localeCompare(nameA);
                });
                break;
        }
    };
    
    // Обробник події для кнопки пошуку
    searchBtn.addEventListener('click', searchOrders);
    
    // Обробник події для поля вводу (пошук при натисканні Enter)
    searchInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') {
            searchOrders();
        }
    });
    
    // Обробник події для кнопки скидання
    resetBtn.addEventListener('click', () => {
        searchInput.value = '';
        searchType.value = 'all';
        sortSelect.value = 'date-desc';
        
        // Відмічаємо всі чекбокси статусів
        statusFilters.forEach(checkbox => {
            checkbox.checked = true;
        });
        
        // Скидаємо фільтр і показуємо всі замовлення
        filteredOrders = [...allOrders];
        sortOrders();
        renderOrders();
    });
    
    // Обробники подій для фільтрів статусу
    statusFilters.forEach(checkbox => {
        checkbox.addEventListener('change', searchOrders);
    });
    
    // Обробник події для зміни сортування
    if (sortSelect) {
        sortSelect.addEventListener('change', () => {
            sortOrders();
            renderOrders();
        });
    }
    
    // Обробник події для експорту замовлень у CSV
    if (exportBtn) {
        exportBtn.addEventListener('click', exportOrdersToCsv);
    }
}

// Функція для оновлення статусу замовлення
function updateOrderStatus(event) {
    const btn = event.target;
    const orderId = btn.dataset.orderId;
    const statusSelect = ordersList.querySelector(`.order-status-select[data-order-id="${orderId}"]`);
    const newStatus = statusSelect.value;
    
    try {
        // Знаходимо всі ключі замовлень
        const orderKeys = Object.keys(localStorage).filter(key => key.startsWith('orders_'));
        
        // Шукаємо замовлення у всіх користувачів
        let orderUpdated = false;
        
        orderKeys.forEach(key => {
            const orders = JSON.parse(localStorage.getItem(key) || '[]');
            const orderIndex = orders.findIndex(order => order.id === orderId);
            
            if (orderIndex !== -1) {
                // Знайшли замовлення, оновлюємо статус
                orders[orderIndex].status = newStatus;
                localStorage.setItem(key, JSON.stringify(orders));
                orderUpdated = true;
            }
        });
        
        if (orderUpdated) {
            // Оновлюємо відображення на сторінці
            const orderCard = btn.closest('.order-card');
            const statusElement = orderCard.querySelector('.order-status');
            
            // Видаляємо всі класи статусу
            statusElement.classList.remove('behandles', 'sendt', 'levert', 'kansellert');
            // Додаємо новий клас
            statusElement.classList.add(newStatus.toLowerCase());
            // Оновлюємо текст
            statusElement.textContent = newStatus;
            
            // Показуємо повідомлення про успіх
            alert('Bestillingsstatus oppdatert!');
        } else {
            alert('Kunne ikke finne bestillingen');
        }
    } catch (error) {
        console.error('Error updating order status:', error);
        alert('Feil ved oppdatering av bestillingsstatus: ' + error.message);
    }
}

// Функція для розгортання/згортання деталей замовлення
function toggleOrderDetails(event) {
    // Ігноруємо клік на кнопках та селекті
    if (event.target.closest('.order-actions')) return;
    
    const orderCard = event.target.closest('.order-card');
    const orderDetails = orderCard.querySelector('.order-details');
    
    // Перемикаємо видимість деталей
    if (orderDetails.style.display === 'block') {
        orderDetails.style.display = 'none';
    } else {
        orderDetails.style.display = 'block';
    }
}

// Функція для скасування замовлення
function cancelOrder(event) {
    const btn = event.target;
    const orderId = btn.dataset.orderId;
    
    if (confirm('Er du sikker på at du vil avbryte denne bestillingen? Dette kan ikke angres.')) {
        try {
            // Знаходимо всі ключі замовлень
            const orderKeys = Object.keys(localStorage).filter(key => key.startsWith('orders_'));
            
            // Шукаємо замовлення у всіх користувачів
            let orderCancelled = false;
            
            orderKeys.forEach(key => {
                const orders = JSON.parse(localStorage.getItem(key) || '[]');
                const orderIndex = orders.findIndex(order => order.id === orderId);
                
                if (orderIndex !== -1) {
                    // Знайшли замовлення, змінюємо статус на "Скасовано"
                    orders[orderIndex].status = 'Kansellert';
                    localStorage.setItem(key, JSON.stringify(orders));
                    orderCancelled = true;
                }
            });
            
            if (orderCancelled) {
                // Оновлюємо відображення на сторінці
                const orderCard = btn.closest('.order-card');
                const statusElement = orderCard.querySelector('.order-status');
                const statusSelect = orderCard.querySelector('.order-status-select');
                
                // Видаляємо всі класи статусу
                statusElement.classList.remove('behandles', 'sendt', 'levert', 'kansellert');
                // Додаємо новий клас
                statusElement.classList.add('kansellert');
                // Оновлюємо текст
                statusElement.textContent = 'Kansellert';
                // Оновлюємо значення в селекті
                statusSelect.value = 'Kansellert';
                // Приховуємо кнопку скасування
                btn.style.display = 'none';
                
                // Оновлюємо дані в масиві замовлень
                const orderInArray = allOrders.find(order => order.id === orderId);
                if (orderInArray) {
                    orderInArray.status = 'Kansellert';
                }
                
                const orderInFiltered = filteredOrders.find(order => order.id === orderId);
                if (orderInFiltered) {
                    orderInFiltered.status = 'Kansellert';
                }
                
                // Показуємо повідомлення про успіх
                alert('Bestillingen er avbrutt!');
            } else {
                alert('Kunne ikke finne bestillingen');
            }
        } catch (error) {
            console.error('Error cancelling order:', error);
            alert('Feil ved avbrytelse av bestilling: ' + error.message);
        }
    }
}

// Функція для відновлення скасованого замовлення
function restoreOrder(event) {
    const btn = event.target;
    const orderId = btn.dataset.orderId;
    
    if (confirm('Vil du gjenopprette denne bestillingen?')) {
        try {
            // Знаходимо всі ключі замовлень
            const orderKeys = Object.keys(localStorage).filter(key => key.startsWith('orders_'));
            
            // Шукаємо замовлення у всіх користувачів
            let orderRestored = false;
            
            orderKeys.forEach(key => {
                const orders = JSON.parse(localStorage.getItem(key) || '[]');
                const orderIndex = orders.findIndex(order => order.id === orderId);
                
                if (orderIndex !== -1) {
                    // Знайшли замовлення, змінюємо статус на "Обробляється"
                    orders[orderIndex].status = 'Behandles';
                    localStorage.setItem(key, JSON.stringify(orders));
                    orderRestored = true;
                }
            });
            
            if (orderRestored) {
                // Оновлюємо відображення на сторінці
                const orderCard = btn.closest('.order-card');
                const statusElement = orderCard.querySelector('.order-status');
                const statusSelect = orderCard.querySelector('.order-status-select');
                
                // Видаляємо всі класи статусу
                statusElement.classList.remove('behandles', 'sendt', 'levert', 'kansellert');
                // Додаємо новий клас
                statusElement.classList.add('behandles');
                // Оновлюємо текст
                statusElement.textContent = 'Behandles';
                // Оновлюємо значення в селекті
                statusSelect.value = 'Behandles';
                // Приховуємо кнопку відновлення
                btn.style.display = 'none';
                
                // Оновлюємо дані в масиві замовлень
                const orderInArray = allOrders.find(order => order.id === orderId);
                if (orderInArray) {
                    orderInArray.status = 'Behandles';
                }
                
                const orderInFiltered = filteredOrders.find(order => order.id === orderId);
                if (orderInFiltered) {
                    orderInFiltered.status = 'Behandles';
                }
                
                // Додаємо кнопку скасування
                const orderActions = orderCard.querySelector('.order-actions');
                const cancelBtn = document.createElement('button');
                cancelBtn.className = 'cancel-order-btn';
                cancelBtn.dataset.orderId = orderId;
                cancelBtn.textContent = 'Avbryt bestilling';
                cancelBtn.addEventListener('click', cancelOrder);
                orderActions.appendChild(cancelBtn);
                
                // Показуємо повідомлення про успіх
                alert('Bestillingen er gjenopprettet!');
            } else {
                alert('Kunne ikke finne bestillingen');
            }
        } catch (error) {
            console.error('Error restoring order:', error);
            alert('Feil ved gjenoppretting av bestilling: ' + error.message);
        }
    }
}

// Ініціалізація функціоналу масових дій
function initBulkActions() {
    const selectAllCheckbox = document.getElementById('selectAllOrders');
    const orderCheckboxes = document.querySelectorAll('.order-select-checkbox:not([disabled])');
    const bulkCancelBtn = document.getElementById('bulkCancelBtn');
    
    if (!selectAllCheckbox || !bulkCancelBtn) return;
    
    // Обробник для чекбокса "Вибрати всі"
    selectAllCheckbox.addEventListener('change', function() {
        const isChecked = this.checked;
        orderCheckboxes.forEach(checkbox => {
            checkbox.checked = isChecked;
        });
    });
    
    // Оновлення стану чекбокса "Вибрати всі" при зміні вибору окремих замовлень
    orderCheckboxes.forEach(checkbox => {
        checkbox.addEventListener('change', function() {
            const allChecked = Array.from(orderCheckboxes).every(cb => cb.checked);
            const someChecked = Array.from(orderCheckboxes).some(cb => cb.checked);
            
            selectAllCheckbox.checked = allChecked;
            selectAllCheckbox.indeterminate = someChecked && !allChecked;
        });
    });
    
    // Обробник для кнопки масового скасування
    bulkCancelBtn.addEventListener('click', function() {
        const selectedOrderIds = Array.from(orderCheckboxes)
            .filter(checkbox => checkbox.checked)
            .map(checkbox => checkbox.dataset.orderId);
        
        if (selectedOrderIds.length === 0) {
            alert('Ingen bestillinger er valgt');
            return;
        }
        
        if (confirm(`Er du sikker på at du vil avbryte ${selectedOrderIds.length} valgte bestillinger?`)) {
            bulkCancelOrders(selectedOrderIds);
        }
    });
}

// Функція для масового скасування замовлень
function bulkCancelOrders(orderIds) {
    if (!orderIds || orderIds.length === 0) return;
    
    try {
        // Знаходимо всі ключі замовлень
        const orderKeys = Object.keys(localStorage).filter(key => key.startsWith('orders_'));
        
        // Лічильник скасованих замовлень
        let cancelledCount = 0;
        
        // Проходимо по всіх ключах і шукаємо замовлення для скасування
        orderKeys.forEach(key => {
            const orders = JSON.parse(localStorage.getItem(key) || '[]');
            let hasChanges = false;
            
            orders.forEach(order => {
                if (orderIds.includes(order.id) && order.status !== 'Kansellert') {
                    order.status = 'Kansellert';
                    hasChanges = true;
                    cancelledCount++;
                }
            });
            
            if (hasChanges) {
                localStorage.setItem(key, JSON.stringify(orders));
            }
        });
        
        if (cancelledCount > 0) {
            // Оновлюємо дані в масивах замовлень
            orderIds.forEach(orderId => {
                const orderInArray = allOrders.find(order => order.id === orderId);
                if (orderInArray && orderInArray.status !== 'Kansellert') {
                    orderInArray.status = 'Kansellert';
                }
                
                const orderInFiltered = filteredOrders.find(order => order.id === orderId);
                if (orderInFiltered && orderInFiltered.status !== 'Kansellert') {
                    orderInFiltered.status = 'Kansellert';
                }
            });
            
            // Перерендеримо список замовлень
            renderOrders();
            
            // Показуємо повідомлення про успіх
            alert(`${cancelledCount} bestillinger er avbrutt!`);
        } else {
            alert('Ingen bestillinger ble avbrutt');
        }
    } catch (error) {
        console.error('Error cancelling orders in bulk:', error);
        alert('Feil ved avbrytelse av bestillinger: ' + error.message);
    }
}

// Load users
function loadUsers() {
    if (!usersList) return;
    
    try {
        // Показуємо індикатор завантаження
        usersList.innerHTML = '<div class="loading">Laster brukere...</div>';
        
        // Очищуємо масив користувачів
        allUsers = [];
        
        // Шукаємо всі ключі, які можуть містити інформацію про користувачів
        const userKeys = Object.keys(localStorage).filter(key => 
            key.startsWith('user_') || 
            key === 'neas_users' || 
            key === 'users'
        );
        
        // Додаємо поточного користувача
        const currentUser = UserManager.getCurrentUser();
        if (currentUser && !allUsers.some(user => user.email === currentUser.email)) {
            allUsers.push(currentUser);
        }
        
        // Обробляємо кожен ключ
        userKeys.forEach(key => {
            try {
                const data = JSON.parse(localStorage.getItem(key) || '[]');
                
                // Якщо дані - масив користувачів
                if (Array.isArray(data)) {
                    data.forEach(user => {
                        // Перевіряємо, чи користувач ще не доданий
                        if (user && user.email && !allUsers.some(u => u.email === user.email)) {
                            allUsers.push(user);
                        }
                    });
                } 
                // Якщо дані - окремий користувач
                else if (data && data.email) {
                    if (!allUsers.some(user => user.email === data.email)) {
                        allUsers.push(data);
                    }
                }
            } catch (e) {
                console.error(`Error parsing user data from ${key}:`, e);
            }
        });
        
        // Ініціалізуємо відфільтрованих користувачів
        filteredUsers = [...allUsers];
        
        // Оновлюємо статистику на дашборді
        const statUsers = document.getElementById('statUsers');
        if (statUsers) {
            statUsers.textContent = allUsers.length;
        }
        
        // Рендеримо користувачів
        renderUsers();
        
        // Ініціалізуємо обробники подій для пошуку
        initUserSearchHandlers();
    } catch (error) {
        console.error('Error loading users:', error);
        usersList.innerHTML = `<div class="error">Error loading users: ${error.message}</div>`;
    }
}

// Функція для рендерингу користувачів
function renderUsers() {
    if (!usersList) return;
    
    // Отримуємо поточного користувача
    const currentUser = UserManager.getCurrentUser();
    
    if (filteredUsers.length === 0) {
        usersList.innerHTML = '<div class="no-items">Ingen brukere funnet</div>';
    } else {
        usersList.innerHTML = filteredUsers.map(user => {
            const isAdmin = user.isAdmin ? 'Admin' : 'Bruker';
            const adminClass = user.isAdmin ? 'user-admin' : 'user-regular';
            const isCurrentUser = currentUser && currentUser.email === user.email;
            
            return `
                <div class="user-item" data-email="${user.email}">
                    <div class="user-info">
                        <div class="user-name">${user.firstname || ''} ${user.lastname || ''}</div>
                        <div class="user-email">${user.email || ''}</div>
                        <div class="user-phone">${user.phone || ''}</div>
                        <div class="user-role ${adminClass}">${isAdmin}</div>
                    </div>
                    <div class="user-actions">
                        <button class="view-user-orders-btn" data-email="${user.email}">Se bestillinger</button>
                        <button class="edit-user-btn" data-email="${user.email}">Rediger</button>
                        <button class="toggle-admin-btn" data-email="${user.email}" ${isCurrentUser ? 'disabled' : ''}>
                            ${user.isAdmin ? 'Fjern admin' : 'Gjør til admin'}
                        </button>
                        <button class="delete-user-btn" data-email="${user.email}" ${isCurrentUser ? 'disabled' : ''}>
                            Slett
                        </button>
                    </div>
                </div>
            `;
        }).join('');
        
        // Додаємо обробники подій для кнопок
        usersList.querySelectorAll('.view-user-orders-btn').forEach(btn => {
            btn.addEventListener('click', viewUserOrders);
        });
        
        usersList.querySelectorAll('.edit-user-btn').forEach(btn => {
            btn.addEventListener('click', handleUserEdit);
        });
        
        usersList.querySelectorAll('.toggle-admin-btn').forEach(btn => {
            btn.addEventListener('click', toggleUserAdmin);
        });
        
        usersList.querySelectorAll('.delete-user-btn').forEach(btn => {
            btn.addEventListener('click', handleUserDelete);
        });
    }
}

// Ініціалізація обробників подій для пошуку користувачів
function initUserSearchHandlers() {
    const searchInput = document.getElementById('userSearchInput');
    const searchType = document.getElementById('userSearchType');
    const searchBtn = document.getElementById('userSearchBtn');
    const resetBtn = document.getElementById('userResetBtn');
    const roleFilters = document.querySelectorAll('.role-filter');
    
    if (!searchInput || !searchType || !searchBtn || !resetBtn) return;
    
    // Функція пошуку
    const searchUsers = () => {
        const query = searchInput.value.trim().toLowerCase();
        const type = searchType.value;
        
        // Отримуємо вибрані ролі
        const selectedRoles = Array.from(roleFilters)
            .filter(checkbox => checkbox.checked)
            .map(checkbox => checkbox.value);
        
        // Спочатку фільтруємо за роллю
        filteredUsers = allUsers.filter(user => {
            if (selectedRoles.includes('admin') && user.isAdmin) return true;
            if (selectedRoles.includes('user') && !user.isAdmin) return true;
            return false;
        });
        
        // Якщо є пошуковий запит, фільтруємо далі
        if (query) {
            filteredUsers = filteredUsers.filter(user => {
                const fullName = `${user.firstname || ''} ${user.lastname || ''}`.toLowerCase();
                const email = (user.email || '').toLowerCase();
                const phone = (user.phone || '').toLowerCase();
                const role = user.isAdmin ? 'admin' : 'bruker';
                
                switch (type) {
                    case 'name':
                        return fullName.includes(query);
                    case 'email':
                        return email.includes(query);
                    case 'phone':
                        return phone.includes(query);
                    case 'role':
                        return role.includes(query);
                    case 'all':
                    default:
                        return fullName.includes(query) || 
                               email.includes(query) || 
                               phone.includes(query) || 
                               role.includes(query);
                }
            });
        }
        
        // Рендеримо відфільтрованих користувачів
        renderUsers();
    };
    
    // Обробник події для кнопки пошуку
    searchBtn.addEventListener('click', searchUsers);
    
    // Обробник події для поля вводу (пошук при натисканні Enter)
    searchInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') {
            searchUsers();
        }
    });
    
    // Обробник події для кнопки скидання
    resetBtn.addEventListener('click', () => {
        searchInput.value = '';
        searchType.value = 'all';
        
        // Відмічаємо всі чекбокси ролей
        roleFilters.forEach(checkbox => {
            checkbox.checked = true;
        });
        
        // Скидаємо фільтр і показуємо всіх користувачів
        filteredUsers = [...allUsers];
        renderUsers();
    });
    
    // Обробники подій для фільтрів ролей
    roleFilters.forEach(checkbox => {
        checkbox.addEventListener('change', searchUsers);
    });
}

// Функція для перегляду замовлень користувача
function viewUserOrders(event) {
    const btn = event.target;
    const userEmail = btn.dataset.email;
    
    // Переходимо на вкладку замовлень
    switchSection('orders');
    
    // Встановлюємо фільтр для пошуку замовлень цього користувача
    const searchInput = document.getElementById('orderSearchInput');
    const searchType = document.getElementById('orderSearchType');
    
    if (searchInput && searchType) {
        searchInput.value = userEmail;
        searchType.value = 'email';
        
        // Запускаємо пошук
        const searchBtn = document.getElementById('orderSearchBtn');
        if (searchBtn) {
            searchBtn.click();
        }
    }
}

// Функція для зміни статусу адміністратора користувача
function toggleUserAdmin(event) {
    const btn = event.target;
    const userEmail = btn.dataset.email;
    
    // Отримуємо поточного користувача
    const currentUser = UserManager.getCurrentUser();
    
    // Перевіряємо, чи це не поточний користувач
    if (currentUser && currentUser.email === userEmail) {
        alert('Du kan ikke endre din egen admin-status');
        return;
    }
    
    // Шукаємо користувача в localStorage
    const userKeys = Object.keys(localStorage).filter(key => 
        key.startsWith('user_') || 
        key === 'neas_users' || 
        key === 'users'
    );
    
    let userUpdated = false;
    
    userKeys.forEach(key => {
        try {
            const data = JSON.parse(localStorage.getItem(key) || '[]');
            
            // Якщо дані - масив користувачів
            if (Array.isArray(data)) {
                const userIndex = data.findIndex(user => user && user.email === userEmail);
                if (userIndex !== -1) {
                    // Змінюємо статус адміністратора
                    data[userIndex].isAdmin = !data[userIndex].isAdmin;
                    localStorage.setItem(key, JSON.stringify(data));
                    userUpdated = true;
                }
            } 
            // Якщо дані - окремий користувач
            else if (data && data.email === userEmail) {
                data.isAdmin = !data.isAdmin;
                localStorage.setItem(key, JSON.stringify(data));
                userUpdated = true;
            }
        } catch (e) {
            console.error(`Error updating user data in ${key}:`, e);
        }
    });
    
    if (userUpdated) {
        // Перезавантажуємо список користувачів
        loadUsers();
        alert('Brukerens admin-status er oppdatert');
    } else {
        alert('Kunne ikke finne brukeren');
    }
}

// Функція для редагування користувача
function handleUserEdit(event) {
    const btn = event.target;
    const userEmail = btn.dataset.email;
    
    // Знаходимо користувача за email
    const user = allUsers.find(u => u.email === userEmail);
    if (!user) {
        alert('Kunne ikke finne brukeren');
        return;
    }
    
    // Заповнюємо форму даними користувача
    const userForm = document.getElementById('userForm');
    if (userForm) {
        userForm.elements.firstname.value = user.firstname || '';
        userForm.elements.lastname.value = user.lastname || '';
        userForm.elements.email.value = user.email || '';
        userForm.elements.phone.value = user.phone || '';
        userForm.elements.password.value = ''; // Не показуємо пароль з міркувань безпеки
        userForm.elements.isAdmin.checked = user.isAdmin || false;
        
        // Зберігаємо оригінальний email для ідентифікації при оновленні
        userForm.dataset.editEmail = user.email;
        
        // Показуємо форму
        hideAllModals();
        userFormContainer.style.display = 'flex';
    }
}

// Функція для видалення користувача
function handleUserDelete(event) {
    const btn = event.target;
    const userEmail = btn.dataset.email;
    
    // Отримуємо поточного користувача
    const currentUser = UserManager.getCurrentUser();
    
    // Перевіряємо, чи це не поточний користувач
    if (currentUser && currentUser.email === userEmail) {
        alert('Du kan ikke slette din egen konto');
        return;
    }
    
    // Знаходимо користувача за email
    const user = allUsers.find(u => u.email === userEmail);
    if (!user) {
        alert('Kunne ikke finne brukeren');
        return;
    }
    
    // Запитуємо підтвердження
    const userName = `${user.firstname || ''} ${user.lastname || ''}`.trim();
    if (!confirm(`Er du sikker på at du vil slette brukeren ${userName || userEmail}?`)) {
        return;
    }
    
    // Видаляємо користувача з localStorage
    let userDeleted = false;
    
    // Шукаємо користувача в різних ключах localStorage
    const userKeys = Object.keys(localStorage).filter(key => 
        key.startsWith('user_') || 
        key === 'neas_users' || 
        key === 'users'
    );
    
    userKeys.forEach(key => {
        try {
            const data = JSON.parse(localStorage.getItem(key) || '[]');
            
            // Якщо дані - масив користувачів
            if (Array.isArray(data)) {
                const userIndex = data.findIndex(user => user && user.email === userEmail);
                if (userIndex !== -1) {
                    // Видаляємо користувача з масиву
                    data.splice(userIndex, 1);
                    localStorage.setItem(key, JSON.stringify(data));
                    userDeleted = true;
                }
            } 
            // Якщо дані - окремий користувач
            else if (data && data.email === userEmail) {
                // Видаляємо ключ
                localStorage.removeItem(key);
                userDeleted = true;
            }
        } catch (e) {
            console.error(`Error deleting user data in ${key}:`, e);
        }
    });
    
    if (userDeleted) {
        // Перезавантажуємо список користувачів
        loadUsers();
        alert('Bruker slettet');
    } else {
        alert('Kunne ikke finne brukeren');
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
    document.querySelectorAll('.product-form-container, .category-form-container, .user-form-container').forEach(el => {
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

// Функція для експорту замовлень у CSV
function exportOrdersToCsv() {
    if (filteredOrders.length === 0) {
        alert('Ingen bestillinger å eksportere');
        return;
    }
    
    // Заголовки CSV
    const headers = [
        'Bestillingsnr',
        'Dato',
        'Status',
        'Fornavn',
        'Etternavn',
        'E-post',
        'Telefon',
        'Adresse',
        'Postnummer',
        'By',
        'Total',
        'Produkter'
    ];
    
    // Формуємо рядки для кожного замовлення
    const csvRows = [];
    
    // Додаємо заголовки
    csvRows.push(headers.join(';'));
    
    // Додаємо дані замовлень
    filteredOrders.forEach(order => {
        const customer = order.customer || {};
        const orderDate = new Date(order.date);
        const formattedDate = orderDate.toLocaleDateString('no-NO', { 
            year: 'numeric', 
            month: '2-digit', 
            day: '2-digit',
            hour: '2-digit',
            minute: '2-digit'
        });
        
        // Формуємо список продуктів
        const products = order.items.map(item => 
            `${item.name} (${item.quantity}x ${item.price.toFixed(2)} kr)`
        ).join(', ');
        
        const row = [
            order.id,
            formattedDate,
            order.status,
            customer.firstname || '',
            customer.lastname || '',
            customer.email || '',
            customer.phone || '',
            customer.address || '',
            customer.postal || '',
            customer.city || '',
            order.total.toFixed(2).replace('.', ','),
            products
        ];
        
        // Екрануємо лапки та додаємо рядок
        const escapedRow = row.map(field => {
            // Якщо поле містить лапки, кому або перенос рядка, обгортаємо його в лапки
            if (field.includes('"') || field.includes(';') || field.includes('\n')) {
                return `"${field.replace(/"/g, '""')}"`;
            }
            return field;
        });
        
        csvRows.push(escapedRow.join(';'));
    });
    
    // Об'єднуємо всі рядки
    const csvContent = csvRows.join('\n');
    
    // Створюємо Blob і посилання для завантаження
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    
    // Створюємо посилання для завантаження
    const link = document.createElement('a');
    link.href = url;
    
    // Формуємо ім'я файлу з поточною датою
    const now = new Date();
    const fileName = `bestillinger_${now.getFullYear()}-${(now.getMonth() + 1).toString().padStart(2, '0')}-${now.getDate().toString().padStart(2, '0')}.csv`;
    
    link.setAttribute('download', fileName);
    link.style.display = 'none';
    
    // Додаємо посилання до документу
    document.body.appendChild(link);
    
    // Клікаємо на посилання для запуску завантаження
    link.click();
    
    // Видаляємо посилання
    document.body.removeChild(link);
    
    // Показуємо повідомлення про успіх
    alert(`${filteredOrders.length} bestillinger eksportert til CSV`);
}

// Function to create or update category page
async function createOrUpdateCategoryPage(categoryId) {
    // Get the category information
    const categories = JSON.parse(localStorage.getItem(STORAGE_KEYS.CATEGORIES) || '[]');
    const category = categories.find(cat => cat.id === categoryId);
    
    if (!category) {
        console.error('Category not found for ID:', categoryId);
        return;
    }
    
    // Create a directory for the category if it doesn't exist
    try {
        // Use fetch to check if directory exists by checking for index.html
        const folderName = category.name.toLowerCase().replace(/\s+/g, '-');
        const response = await fetch(`${folderName}/index.html`);
        
        if (response.status === 404) {
            // Directory or file doesn't exist - create it
            await createCategoryPage(category, folderName);
        } else {
            // Directory exists - update product listings
            await updateCategoryProductListing(category, folderName);
        }
    } catch (error) {
        console.error('Error checking/creating category page:', error);
        // If fetch fails, probably the directory doesn't exist
        const folderName = category.name.toLowerCase().replace(/\s+/g, '-');
        await createCategoryPage(category, folderName);
    }
}

// Function to create a new category page
async function createCategoryPage(category, folderName) {
    console.log(`Creating category page for ${category.name} in folder ${folderName}`);
    
    // This function would normally create the directory and files
    // Since we can't directly create directories through the browser,
    // we would need server-side implementation for this
    // For now, just log what would happen
    
    alert(`En ny kategoryside for "${category.name}" burde opprettes i mappen "${folderName}". Dette krever server-side implementering.`);
}

// Function to update product listings on a category page
async function updateCategoryProductListing(category, folderName) {
    console.log(`Updating product listings for ${category.name} in folder ${folderName}`);
    
    // This would update the product listings on an existing category page
    // Since we would need to modify files on the server, this also requires server-side implementation
    
    // For demonstration purposes, just log what would happen
    alert(`Produktoppføringer for kategorien "${category.name}" burde oppdateres. Dette krever server-side implementering.`);
}