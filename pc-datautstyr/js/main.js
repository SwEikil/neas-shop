document.addEventListener('DOMContentLoaded', function() {
    // Initialize auth state
    initializeAuthUI();
    
    // Load products for this category
    loadCategoryProducts();
    
    // Initialize event listeners
    initializeEventListeners();
    
    // Initialize compare functionality
    initializeCompare();
    
    // Initialize favorites functionality
    initializeFavorites();
});

// Initialize auth UI components
function initializeAuthUI() {
    const authLink = document.getElementById('authLink');
    const authLinkText = document.getElementById('authLinkText');
    
    if (!authLink || !authLinkText) return;
    
    const currentUser = getCurrentUser();
    
    if (currentUser) {
        authLinkText.textContent = currentUser.firstname || 'Min konto';
        authLink.href = '../cabinet/cabinet.html';
    } else {
        authLinkText.textContent = 'Logg inn';
        authLink.href = '../login-page/login.html';
    }
}

// Get current user from localStorage
function getCurrentUser() {
    try {
        return JSON.parse(localStorage.getItem('currentUser')) || null;
    } catch (e) {
        console.error('Error parsing current user:', e);
        return null;
    }
}

// Load products for this category (category ID 2 = PC, datautstyr og kontor)
async function loadCategoryProducts() {
    const productsContainer = document.getElementById('productsContainer');
    if (!productsContainer) return;
    
    try {
        // Show loading indicator
        productsContainer.innerHTML = '<div class="loading">Laster produkter...</div>';
        
        // Load products from local storage or API
        let products = [];
        
        try {
            // Try to load from API first
            const response = await fetch('http://localhost:3000/api/products');
            if (response.ok) {
                products = await response.json();
            } else {
                throw new Error('Could not load from API');
            }
        } catch (e) {
            console.log('Failed to load from API, using localStorage:', e);
            // Fallback to local storage
            products = JSON.parse(localStorage.getItem('neas_products') || '[]');
        }
        
        // Filter products for this category (category ID 2)
        const categoryProducts = products.filter(product => product.category === '2');
        
        if (categoryProducts.length === 0) {
            productsContainer.innerHTML = '<div class="no-products">Ingen produkter funnet i denne kategorien</div>';
            return;
        }
        
        // Render products
        renderProducts(categoryProducts);
        
    } catch (error) {
        console.error('Error loading products:', error);
        productsContainer.innerHTML = `<div class="error">Error loading products: ${error.message}</div>`;
    }
}

// Render product cards
function renderProducts(products) {
    const productsContainer = document.getElementById('productsContainer');
    if (!productsContainer) return;
    
    // Generate HTML for product cards
    const productsHTML = products.map(product => {
        const image = product.images && product.images.length > 0 ? product.images[0] : '../img/placeholder.jpg';
        
        // Extract category-specific data if available
        let specHighlights = '';
        if (product.categorySpecificData) {
            const specs = product.categorySpecificData;
            
            // Build specification highlights based on product type
            if (specs.processorType) {
                specHighlights += `<li>${specs.processorType}</li>`;
            }
            if (specs.ramSize) {
                specHighlights += `<li>${specs.ramSize} RAM</li>`;
            }
            if (specs.storageCapacity) {
                specHighlights += `<li>${specs.storageCapacity} lagring</li>`;
            }
            if (specs.screenSize) {
                specHighlights += `<li>${specs.screenSize}" skjerm</li>`;
            }
            if (specs.graphicsCard) {
                specHighlights += `<li>${specs.graphicsCard}</li>`;
            }
        }
        
        // If no specific specs, use general features
        if (!specHighlights && product.features) {
            const features = product.features.split(',');
            specHighlights = features.map(feature => `<li>${feature.trim()}</li>`).join('');
        }
        
        return `
            <div class="product-card" data-id="${product.id || product._id}">
                <div class="product-card-header">
                    <div class="product-card-favorite">
                        <button class="favorite-button" data-product-id="${product.id || product._id}">
                            <img src="../img/favorite.svg" alt="Favorite">
                        </button>
                    </div>
                    <div class="product-card-compare">
                        <button class="compare-button" data-product-id="${product.id || product._id}">
                            <img src="../img/scales.svg" alt="Compare">
                        </button>
                    </div>
                </div>
                <div class="product-card-image">
                    <img src="${image}" alt="${product.name}">
                </div>
                <div class="product-card-content">
                    <h3 class="product-name">${product.name}</h3>
                    <div class="product-brand">${product.brand || ''}</div>
                    <div class="product-specs">
                        <ul>
                            ${specHighlights}
                        </ul>
                    </div>
                    <div class="product-price">${product.price} kr</div>
                    <div class="product-actions">
                        <button class="view-product-btn" data-product-id="${product.id || product._id}">
                            Se produkt
                        </button>
                        <button class="add-to-cart-btn" data-product-id="${product.id || product._id}">
                            <img src="../img/shopping-cart.svg" alt="Add to cart">
                        </button>
                    </div>
                </div>
            </div>
        `;
    }).join('');
    
    productsContainer.innerHTML = productsHTML;
    
    // Add event listeners to buttons
    addProductCardEventListeners();
}

// Add event listeners to product card buttons
function addProductCardEventListeners() {
    // View product buttons
    document.querySelectorAll('.view-product-btn').forEach(button => {
        button.addEventListener('click', function() {
            const productId = this.dataset.productId;
            viewProductDetails(productId);
        });
    });
    
    // Add to cart buttons
    document.querySelectorAll('.add-to-cart-btn').forEach(button => {
        button.addEventListener('click', function(e) {
            e.stopPropagation();
            const productId = this.dataset.productId;
            addToCart(productId);
        });
    });
    
    // Favorite buttons
    document.querySelectorAll('.favorite-button').forEach(button => {
        button.addEventListener('click', function(e) {
            e.stopPropagation();
            const productId = this.dataset.productId;
            toggleFavorite(productId, this);
        });
    });
    
    // Compare buttons - handled by compare.js
    // The compare.js script handles both .scales-btn and .compare-button classes
    // So we don't need separate event listeners here
    
    // Make whole card clickable
    document.querySelectorAll('.product-card').forEach(card => {
        card.addEventListener('click', function() {
            const productId = this.dataset.id;
            viewProductDetails(productId);
        });
    });
}

// View product details
function viewProductDetails(productId) {
    // Redirect to product page
    window.location.href = `../product/product.html?id=${productId}`;
}

// Add product to cart
function addToCart(productId) {
    // Get product information
    const product = getProductById(productId);
    if (!product) return;
    
    try {
        // Get existing cart
        let cart = JSON.parse(localStorage.getItem('cart') || '[]');
        
        // Check if product already in cart
        const existingItemIndex = cart.findIndex(item => item.id === productId);
        
        if (existingItemIndex >= 0) {
            // Increment quantity
            cart[existingItemIndex].quantity += 1;
        } else {
            // Add new item
            cart.push({
                id: productId,
                name: product.name,
                price: product.price,
                image: product.images && product.images.length > 0 ? product.images[0] : '../img/placeholder.jpg',
                quantity: 1
            });
        }
        
        // Save cart
        localStorage.setItem('cart', JSON.stringify(cart));
        
        // Update cart counter
        updateCartCounter();
        
        // Show success message
        showNotification('Produkt lagt i handlekurven', 'success');
        
    } catch (error) {
        console.error('Error adding to cart:', error);
        showNotification('Kunne ikke legge til i handlekurven', 'error');
    }
}

// Get product by ID
function getProductById(productId) {
    try {
        const products = JSON.parse(localStorage.getItem('neas_products') || '[]');
        return products.find(p => (p.id === productId) || (p._id === productId));
    } catch (error) {
        console.error('Error getting product:', error);
        return null;
    }
}

// Update cart counter
function updateCartCounter() {
    const cartCounter = document.querySelector('.cart-counter');
    if (!cartCounter) return;
    
    try {
        const cart = JSON.parse(localStorage.getItem('cart') || '[]');
        const totalItems = cart.reduce((total, item) => total + item.quantity, 0);
        
        cartCounter.textContent = totalItems;
        cartCounter.style.display = totalItems > 0 ? 'flex' : 'none';
    } catch (error) {
        console.error('Error updating cart counter:', error);
    }
}

// Show notification
function showNotification(message, type = 'info') {
    // Create notification element if it doesn't exist
    let notification = document.querySelector('.notification');
    
    if (!notification) {
        notification = document.createElement('div');
        notification.className = 'notification';
        document.body.appendChild(notification);
    }
    
    // Set message and type
    notification.textContent = message;
    notification.className = `notification ${type}`;
    
    // Show notification
    notification.classList.add('show');
    
    // Hide after 3 seconds
    setTimeout(() => {
        notification.classList.remove('show');
    }, 3000);
}

// Initialize event listeners
function initializeEventListeners() {
    // Category menu toggle - handled by styles/header.js
    // This function is kept for other event listeners
    
    // Filter checkboxes
    document.querySelectorAll('.filter-checkbox').forEach(checkbox => {
        checkbox.addEventListener('change', applyFilters);
    });
    
    // Price range slider
    const priceRange = document.querySelector('.price-range');
    if (priceRange) {
        priceRange.addEventListener('input', function() {
            const minPrice = document.querySelector('.min-price');
            if (minPrice) {
                minPrice.textContent = this.value + ' kr';
            }
            applyFilters();
        });
    }
    
    // Sort options
    const sortOptions = document.getElementById('sortOptions');
    if (sortOptions) {
        sortOptions.addEventListener('change', applyFilters);
    }
    
    // Update cart counter on load
    updateCartCounter();
}

// Apply filters to products
function applyFilters() {
    try {
        // Get all products for this category
        const products = JSON.parse(localStorage.getItem('neas_products') || '[]')
            .filter(product => product.category === '2');
        
        if (products.length === 0) return;
        
        // Get selected filters
        const selectedTypes = Array.from(document.querySelectorAll('.filter-checkbox[data-filter]:checked'))
            .map(checkbox => checkbox.dataset.filter);
            
        // Get selected brands
        const selectedBrands = Array.from(document.querySelectorAll('.filter-checkbox[data-filter]:checked'))
            .map(checkbox => checkbox.dataset.filter)
            .filter(filter => ['apple', 'dell', 'hp', 'asus', 'lenovo', 'samsung'].includes(filter));
        
        // Get price range
        const priceRange = document.querySelector('.price-range');
        const maxPrice = priceRange ? parseInt(priceRange.value) : 50000;
        
        // Filter products
        let filteredProducts = products;
        
        // Apply type filter if any selected
        if (selectedTypes.length > 0) {
            filteredProducts = filteredProducts.filter(product => {
                // Check in features or name for type matches
                const productText = (product.features || '') + ' ' + (product.name || '');
                return selectedTypes.some(type => 
                    productText.toLowerCase().includes(type.toLowerCase())
                );
            });
        }
        
        // Apply brand filter if any selected
        if (selectedBrands.length > 0) {
            filteredProducts = filteredProducts.filter(product => {
                return selectedBrands.some(brand => 
                    (product.brand || '').toLowerCase().includes(brand.toLowerCase())
                );
            });
        }
        
        // Apply price filter
        filteredProducts = filteredProducts.filter(product => 
            parseInt(product.price) <= maxPrice
        );
        
        // Apply sorting
        const sortOption = document.getElementById('sortOptions').value;
        
        switch (sortOption) {
            case 'price-asc':
                filteredProducts.sort((a, b) => parseFloat(a.price) - parseFloat(b.price));
                break;
            case 'price-desc':
                filteredProducts.sort((a, b) => parseFloat(b.price) - parseFloat(a.price));
                break;
            case 'name-asc':
                filteredProducts.sort((a, b) => a.name.localeCompare(b.name));
                break;
            case 'name-desc':
                filteredProducts.sort((a, b) => b.name.localeCompare(a.name));
                break;
            case 'newest':
                filteredProducts.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
                break;
            case 'popular':
            default:
                // No specific sorting, use default
                break;
        }
        
        // Render filtered products
        renderProducts(filteredProducts);
        
    } catch (error) {
        console.error('Error applying filters:', error);
    }
}

// Initialize compare functionality
function initializeCompare() {
    const compareLink = document.getElementById('compareLink');
    const compareModal = document.getElementById('compareModal');
    const modalOverlay = document.getElementById('modalOverlay');
    const closeModalBtn = compareModal ? compareModal.querySelector('.close-modal') : null;
    const clearCompareBtn = compareModal ? compareModal.querySelector('.compare-clear') : null;
    
    if (compareLink) {
        compareLink.addEventListener('click', function(e) {
            e.preventDefault();
            if (compareModal && modalOverlay) {
                compareModal.classList.add('active');
                modalOverlay.classList.add('active');
                loadCompareProducts();
            }
        });
    }
    
    if (closeModalBtn) {
        closeModalBtn.addEventListener('click', function() {
            compareModal.classList.remove('active');
            modalOverlay.classList.remove('active');
        });
    }
    
    if (clearCompareBtn) {
        clearCompareBtn.addEventListener('click', function() {
            localStorage.removeItem('compareProducts');
            updateCompareCounter();
            loadCompareProducts();
        });
    }
    
    // Update compare counter on load
    updateCompareCounter();
}

// Toggle product in compare list - now handled by compare.js
// This function is kept for backward compatibility but delegates to CompareManager
function toggleCompare(productId, button) {
    // Check if CompareManager is available
    if (window.compareManager) {
        const productCard = button?.closest('.product-card');
        const product = {
            id: productId,
            name: productCard?.querySelector('h3, .product-title, .product-name')?.textContent || 'Product',
            price: productCard?.querySelector('.price, .product-price')?.textContent || '',
            image: productCard?.querySelector('img')?.src || ''
        };
        
        const isInCompare = window.compareManager.items.some(item => item.id === productId);
        if (isInCompare) {
            window.compareManager.removeItem(productId);
        } else {
            window.compareManager.addItem(product);
        }
    } else {
        // Fallback to legacy method if CompareManager not available
        try {
            let compareItems = JSON.parse(localStorage.getItem('compareItems') || '[]');
            const existingItem = compareItems.find(item => item.id === productId);
            
            if (existingItem) {
                compareItems = compareItems.filter(item => item.id !== productId);
                showNotification('Produkt fjernet fra sammenligningen', 'info');
            } else {
                if (compareItems.length >= 3) {
                    showNotification('Du kan bare sammenligne opptil 3 produkter', 'error');
                    return;
                }
                const productCard = button?.closest('.product-card');
                compareItems.push({
                    id: productId,
                    name: productCard?.querySelector('h3, .product-title, .product-name')?.textContent || 'Product',
                    price: productCard?.querySelector('.price, .product-price')?.textContent || '',
                    image: productCard?.querySelector('img')?.src || ''
                });
                showNotification('Produkt lagt til i sammenligningen', 'success');
            }
            
            localStorage.setItem('compareItems', JSON.stringify(compareItems));
            updateCompareCounter();
            
            if (button) {
                if (existingItem) {
                    button.classList.remove('active');
                } else {
                    button.classList.add('active');
                }
            }
        } catch (error) {
            console.error('Error toggling compare:', error);
        }
    }
}

// Update compare counter
function updateCompareCounter() {
    // Use CompareManager if available
    if (window.compareManager) {
        window.compareManager.updateCompareCounter();
        return;
    }
    
    // Fallback to manual update
    const compareCounter = document.querySelector('.compare-counter');
    if (!compareCounter) return;
    
    try {
        // Use new storage key, fallback to legacy
        let compareItems = JSON.parse(localStorage.getItem('compareItems') || '[]');
        if (compareItems.length === 0) {
            const legacyItems = JSON.parse(localStorage.getItem('compareProducts') || '[]');
            compareItems = legacyItems;
        }
        compareCounter.textContent = compareItems.length;
        compareCounter.style.display = compareItems.length > 0 ? 'flex' : 'none';
    } catch (error) {
        console.error('Error updating compare counter:', error);
    }
}

// Load products in compare modal
function loadCompareProducts() {
    // Use CompareManager if available
    if (window.compareManager && window.compareManager.renderCompareCards) {
        window.compareManager.renderCompareCards();
        return;
    }
    
    const compareProducts = document.querySelector('.compare-products');
    if (!compareProducts) return;
    
    try {
        // Use new storage key, fallback to legacy
        let compareItems = JSON.parse(localStorage.getItem('compareItems') || '[]');
        let productIds = compareItems.map(item => item.id || item);
        
        // Fallback to legacy format
        if (productIds.length === 0) {
            productIds = JSON.parse(localStorage.getItem('compareProducts') || '[]');
        }
        
        if (productIds.length === 0) {
            compareProducts.innerHTML = '<div class="no-compare-products">Ingen produkter å sammenligne</div>';
            return;
        }
        
        // Get products
        const allProducts = JSON.parse(localStorage.getItem('neas_products') || '[]');
        const products = productIds.map(id => allProducts.find(p => (p.id === id) || (p._id === id)))
            .filter(p => p); // Filter out undefined products
        
        // Render products
        compareProducts.innerHTML = products.map(product => {
            const image = product.images && product.images.length > 0 ? product.images[0] : '../img/placeholder.jpg';
            
            return `
                <div class="compare-product-card" data-id="${product.id || product._id}">
                    <div class="compare-product-remove">
                        <button class="remove-compare-btn" data-product-id="${product.id || product._id}">
                            <img src="../img/X.svg" alt="Remove">
                        </button>
                    </div>
                    <div class="compare-product-image">
                        <img src="${image}" alt="${product.name}">
                    </div>
                    <div class="compare-product-info">
                        <h3 class="compare-product-name">${product.name}</h3>
                        <div class="compare-product-price">${product.price} kr</div>
                        <button class="compare-add-to-cart-btn" data-product-id="${product.id || product._id}">
                            Legg i handlekurv
                        </button>
                    </div>
                </div>
            `;
        }).join('');
        
        // Add event listeners
        compareProducts.querySelectorAll('.remove-compare-btn').forEach(button => {
            button.addEventListener('click', function() {
                const productId = this.dataset.productId;
                toggleCompare(productId);
                loadCompareProducts();
            });
        });
        
        compareProducts.querySelectorAll('.compare-add-to-cart-btn').forEach(button => {
            button.addEventListener('click', function() {
                const productId = this.dataset.productId;
                addToCart(productId);
            });
        });
        
        // Update compare details
        updateCompareDetails(products);
        
    } catch (error) {
        console.error('Error loading compare products:', error);
    }
}

// Update compare details table
function updateCompareDetails(products) {
    // This would populate the comparison details based on the category-specific fields
    // For brevity, this is a simplified implementation
    console.log('Would update compare details for products:', products);
}

// Initialize favorites functionality
function initializeFavorites() {
    const favoritesLink = document.getElementById('favoritesLink');
    const favoritesModal = document.getElementById('favoritesModal');
    const modalOverlay = document.getElementById('modalOverlay');
    const closeModalBtn = favoritesModal ? favoritesModal.querySelector('.close-modal') : null;
    const clearFavoritesBtn = favoritesModal ? favoritesModal.querySelector('.clear-list') : null;
    
    // Close modal function
    function closeFavoritesModal() {
        if (favoritesModal) favoritesModal.style.display = 'none';
        if (modalOverlay) modalOverlay.style.display = 'none';
        document.body.style.overflow = '';
    }
    
    if (favoritesLink) {
        favoritesLink.addEventListener('click', function(e) {
            e.preventDefault();
            if (favoritesModal && modalOverlay) {
                favoritesModal.style.display = 'block';
                modalOverlay.style.display = 'block';
                document.body.style.overflow = 'hidden';
                loadFavoriteProducts();
            }
        });
    }
    
    if (closeModalBtn) {
        closeModalBtn.addEventListener('click', closeFavoritesModal);
    }
    
    if (modalOverlay) {
        modalOverlay.addEventListener('click', function(e) {
            // Check which modal is open
            if (favoritesModal && favoritesModal.style.display === 'block') {
                closeFavoritesModal();
            } else if (document.getElementById('productModal') && document.getElementById('productModal').style.display === 'block') {
                // Close product modal if open
                const productModal = document.getElementById('productModal');
                if (productModal) {
                    productModal.style.display = 'none';
                    modalOverlay.style.display = 'none';
                    document.body.style.overflow = '';
                }
            }
        });
    }
    
    if (clearFavoritesBtn) {
        clearFavoritesBtn.addEventListener('click', function() {
            localStorage.removeItem('favoriteProducts');
            loadFavoriteProducts();
        });
    }
    
    // Mark favorite buttons on load
    markFavoriteButtons();
}

// Toggle product in favorites
function toggleFavorite(productId, button) {
    try {
        let favoriteProducts = JSON.parse(localStorage.getItem('favoriteProducts') || '[]');
        
        const index = favoriteProducts.indexOf(productId);
        
        if (index === -1) {
            // Add to favorites
            favoriteProducts.push(productId);
            showNotification('Produkt lagt til i favoritter', 'success');
        } else {
            // Remove from favorites
            favoriteProducts.splice(index, 1);
            showNotification('Produkt fjernet fra favoritter', 'info');
        }
        
        localStorage.setItem('favoriteProducts', JSON.stringify(favoriteProducts));
        
        // Update button state
        if (button) {
            if (index === -1) {
                button.classList.add('active');
            } else {
                button.classList.remove('active');
            }
        }
        
    } catch (error) {
        console.error('Error toggling favorite:', error);
    }
}

// Mark favorite buttons for products that are in favorites
function markFavoriteButtons() {
    try {
        const favoriteProducts = JSON.parse(localStorage.getItem('favoriteProducts') || '[]');
        
        document.querySelectorAll('.favorite-button').forEach(button => {
            const productId = button.dataset.productId;
            if (favoriteProducts.includes(productId)) {
                button.classList.add('active');
            } else {
                button.classList.remove('active');
            }
        });
    } catch (error) {
        console.error('Error marking favorite buttons:', error);
    }
}

// Load favorite products in modal
function loadFavoriteProducts() {
    const favoritesList = document.querySelector('.favorites-list');
    if (!favoritesList) return;
    
    try {
        const productIds = JSON.parse(localStorage.getItem('favoriteProducts') || '[]');
        
        if (productIds.length === 0) {
            favoritesList.innerHTML = '<div class="no-favorites">Ingen favoritter ennå</div>';
            return;
        }
        
        // Get products
        const allProducts = JSON.parse(localStorage.getItem('neas_products') || '[]');
        const products = productIds.map(id => allProducts.find(p => (p.id === id) || (p._id === id)))
            .filter(p => p); // Filter out undefined products
        
        // Render products
        favoritesList.innerHTML = products.map(product => {
            const image = product.images && product.images.length > 0 ? product.images[0] : '../img/placeholder.jpg';
            
            return `
                <div class="favorite-product-card" data-id="${product.id || product._id}">
                    <div class="favorite-product-image">
                        <img src="${image}" alt="${product.name}">
                    </div>
                    <div class="favorite-product-info">
                        <h3 class="favorite-product-name">${product.name}</h3>
                        <div class="favorite-product-price">${product.price} kr</div>
                    </div>
                    <div class="favorite-product-actions">
                        <button class="remove-favorite-btn" data-product-id="${product.id || product._id}">
                            <img src="../img/X.svg" alt="Remove">
                        </button>
                        <button class="favorite-add-to-cart-btn" data-product-id="${product.id || product._id}">
                            <img src="../img/shopping-cart.svg" alt="Add to cart">
                        </button>
                    </div>
                </div>
            `;
        }).join('');
        
        // Add event listeners
        favoritesList.querySelectorAll('.remove-favorite-btn').forEach(button => {
            button.addEventListener('click', function() {
                const productId = this.dataset.productId;
                toggleFavorite(productId);
                loadFavoriteProducts();
                markFavoriteButtons();
            });
        });
        
        favoritesList.querySelectorAll('.favorite-add-to-cart-btn').forEach(button => {
            button.addEventListener('click', function() {
                const productId = this.dataset.productId;
                addToCart(productId);
            });
        });
        
        favoritesList.querySelectorAll('.favorite-product-card').forEach(card => {
            card.addEventListener('click', function(e) {
                // Don't trigger if clicked on a button
                if (e.target.closest('button')) return;
                
                const productId = this.dataset.id;
                viewProductDetails(productId);
            });
        });
        
    } catch (error) {
        console.error('Error loading favorite products:', error);
    }
} 