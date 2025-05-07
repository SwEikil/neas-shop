document.addEventListener('DOMContentLoaded', function() {
  // Get product ID from URL query parameter
  const urlParams = new URLSearchParams(window.location.search);
  const productId = urlParams.get('id');
  
  if (!productId) {
    showError('Ingen produkt-ID ble funnet. Vennligst gå tilbake til produktkatalogen.');
    return;
  }
  
  // Load product details
  loadProductDetails(productId);
  
  // Setup tab navigation
  setupTabs();
  
  // Setup quantity buttons
  setupQuantityButtons();
  
  // Setup favorite and compare buttons
  setupActionButtons(productId);
});

// Show error message in product container
function showError(message) {
  const container = document.querySelector('.product-container');
  if (container) {
    container.innerHTML = `
      <div class="error-message">
        <p>${message}</p>
        <a href="../maine.html" class="btn">Gå til forsiden</a>
      </div>
    `;
  }
}

// Load product details from API
async function loadProductDetails(productId) {
  try {
    // Show loading state
    const productContainer = document.querySelector('.product-container');
    if (productContainer) {
      productContainer.innerHTML = '<div class="loading">Laster produkt...</div>';
    }
    
    // Fetch product data from API or localStorage
    let response;
    try {
      // First try to get from API
      response = await fetch(`http://localhost:3000/api/products/${productId}`);
      if (!response.ok) throw new Error('API not available');
    } catch (e) {
      // Fallback to localStorage if API is not available
      console.log('API not available, using localStorage');
      const products = JSON.parse(localStorage.getItem('neas_products') || '[]');
      const product = products.find(p => p.id === productId || p._id === productId);
      
      if (!product) {
        throw new Error('Produktet ble ikke funnet');
      }
      
      return populateProductDetails(product);
    }
    
    const product = await response.json();
    
    // Populate product details in page
    populateProductDetails(product);
    
    // Load related products
    loadRelatedProducts(product.category);
    
  } catch (error) {
    console.error('Error loading product:', error);
    showError('Kunne ikke laste produktdetaljer. Vennligst prøv igjen senere.');
  }
}

// Populate product details on the page
function populateProductDetails(product) {
  // Update page title
  document.title = `${product.name} - Neas Shop`;
  
  // Update breadcrumbs
  document.getElementById('productName').textContent = product.name;
  
  // Get category name
  let categoryName = 'Kategori';
  try {
    const categories = JSON.parse(localStorage.getItem('neas_categories') || '[]');
    const category = categories.find(c => c.id === product.category);
    if (category) {
      categoryName = category.name;
      document.getElementById('productCategory').textContent = categoryName;
      document.getElementById('productCategoryName').textContent = categoryName;
    }
  } catch (e) {
    console.error('Error loading category:', e);
  }
  
  // Product title
  document.getElementById('productTitle').textContent = product.name;
  
  // Product images
  const mainImage = document.getElementById('mainProductImage');
  const thumbnailsContainer = document.getElementById('productThumbnails');
  
  if (product.images && product.images.length > 0) {
    mainImage.src = product.images[0];
    mainImage.alt = product.name;
    
    // Create thumbnails
    thumbnailsContainer.innerHTML = product.images.map((img, index) => `
      <div class="thumbnail-item ${index === 0 ? 'active' : ''}" data-image="${img}">
        <img src="${img}" alt="${product.name} - Bilde ${index + 1}">
      </div>
    `).join('');
    
    // Add click events to thumbnails
    const thumbnails = document.querySelectorAll('.thumbnail-item');
    thumbnails.forEach(thumb => {
      thumb.addEventListener('click', function() {
        // Update main image
        mainImage.src = this.dataset.image;
        
        // Update active state
        thumbnails.forEach(t => t.classList.remove('active'));
        this.classList.add('active');
      });
    });
  } else if (product.image) {
    // Fallback to single image
    mainImage.src = product.image;
    mainImage.alt = product.name;
  }
  
  // Product rating
  const ratingElement = document.getElementById('productRating');
  if (product.rating) {
    ratingElement.setAttribute('data-rating', product.rating);
    document.getElementById('ratingCount').textContent = product.ratingCount ? `(${product.ratingCount})` : '(0)';
  }
  
  // Product price
  document.getElementById('productPrice').textContent = `${product.price} kr`;
  
  // Stock status
  const stockStatus = document.getElementById('stockStatus');
  if (product.stock > 0) {
    stockStatus.textContent = 'På lager';
    stockStatus.className = 'stock-status in-stock';
  } else {
    stockStatus.textContent = 'Ikke på lager';
    stockStatus.className = 'stock-status out-of-stock';
  }
  
  // Short description
  if (product.shortDescription) {
    document.getElementById('shortDescription').textContent = product.shortDescription;
  } else if (product.description) {
    // First sentence of full description
    const firstSentence = product.description.split('.')[0] + '.';
    document.getElementById('shortDescription').textContent = firstSentence;
  }
  
  // Full description tab
  const fullDescriptionElement = document.getElementById('fullDescription');
  if (product.description) {
    fullDescriptionElement.innerHTML = `<p>${product.description.replace(/\n/g, '<br>')}</p>`;
  }
  
  // Specifications tab
  const specificationsGrid = document.getElementById('specificationsGrid');
  if (specificationsGrid) {
    let specifications = '';
    
    // Add specifications based on available data
    if (product.brand) specifications += createSpecItem('Merke', product.brand);
    if (product.model) specifications += createSpecItem('Modell', product.model);
    if (product.sku) specifications += createSpecItem('SKU', product.sku);
    if (product.dimensions) specifications += createSpecItem('Dimensjoner', product.dimensions);
    if (product.weight) specifications += createSpecItem('Vekt', product.weight);
    if (product.color) specifications += createSpecItem('Farge', product.color);
    if (product.material) specifications += createSpecItem('Materiale', product.material);
    
    // Parse features if they exist
    if (product.features) {
      let features = product.features;
      if (typeof features === 'string') {
        features = features.split(',').map(f => f.trim());
      }
      
      if (Array.isArray(features)) {
        features.forEach(feature => {
          if (feature.includes(':')) {
            const [label, value] = feature.split(':').map(f => f.trim());
            specifications += createSpecItem(label, value);
          } else {
            specifications += createSpecItem('Funksjon', feature);
          }
        });
      }
    }
    
    specificationsGrid.innerHTML = specifications || '<p>Ingen spesifikasjoner tilgjengelig.</p>';
  }
  
  // Update meta information
  if (product.sku) document.getElementById('productSku').textContent = product.sku;
  if (product.brand) document.getElementById('productBrand').textContent = product.brand;
  
  // Add to cart button handler
  const addToCartBtn = document.querySelector('.add-to-cart-btn');
  if (addToCartBtn) {
    addToCartBtn.addEventListener('click', function() {
      const quantity = parseInt(document.querySelector('.quantity-input').value, 10) || 1;
      
      // Check if cart module is available
      if (window.cart) {
        // Add product to cart
        window.cart.addToCart({
          id: product.id || product._id,
          name: product.name,
          price: parseFloat(product.price),
          image: product.image || (product.images && product.images[0]) || '',
          quantity: quantity
        });
        
        // Show success message
        showToast('Produktet er lagt i handlekurven!');
      } else {
        // Fallback
        alert('Produktet er lagt i handlekurven!');
      }
    });
  }
}

// Create specification item HTML
function createSpecItem(label, value) {
  return `
    <div class="spec-item">
      <span class="spec-label">${label}</span>
      <span class="spec-value">${value}</span>
    </div>
  `;
}

// Setup tabs navigation
function setupTabs() {
  const tabButtons = document.querySelectorAll('.tab-btn');
  const tabPanes = document.querySelectorAll('.tab-pane');
  
  tabButtons.forEach(button => {
    button.addEventListener('click', function() {
      const tabId = this.getAttribute('data-tab');
      
      // Remove active class from all buttons and panes
      tabButtons.forEach(btn => btn.classList.remove('active'));
      tabPanes.forEach(pane => pane.classList.remove('active'));
      
      // Add active class to current button and pane
      this.classList.add('active');
      document.getElementById(tabId).classList.add('active');
    });
  });
}

// Setup quantity selector buttons
function setupQuantityButtons() {
  const minusBtn = document.querySelector('.quantity-btn.minus');
  const plusBtn = document.querySelector('.quantity-btn.plus');
  const quantityInput = document.querySelector('.quantity-input');
  
  if (minusBtn && plusBtn && quantityInput) {
    minusBtn.addEventListener('click', function() {
      let quantity = parseInt(quantityInput.value, 10);
      if (quantity > 1) {
        quantityInput.value = quantity - 1;
      }
    });
    
    plusBtn.addEventListener('click', function() {
      let quantity = parseInt(quantityInput.value, 10);
      if (quantity < 99) {
        quantityInput.value = quantity + 1;
      }
    });
  }
}

// Setup favorite and compare buttons
function setupActionButtons(productId) {
  const favoriteBtn = document.getElementById('favoriteBtn');
  const compareBtn = document.getElementById('compareBtn');
  
  if (favoriteBtn) {
    // Check if product is in favorites
    const favorites = JSON.parse(localStorage.getItem('favorites') || '[]');
    const isInFavorites = favorites.includes(productId);
    
    // Update button state
    if (isInFavorites) {
      favoriteBtn.classList.add('active');
      favoriteBtn.innerHTML = `
        <img src="../img/fill-heart.svg" alt="Remove from favorites">
        <span>Fjern fra favoritter</span>
      `;
    }
    
    // Add click handler
    favoriteBtn.addEventListener('click', function() {
      toggleFavorite(productId, favoriteBtn);
    });
  }
  
  if (compareBtn) {
    // Check if product is in compare
    const compareItems = JSON.parse(localStorage.getItem('compareItems') || '[]');
    const isInCompare = compareItems.includes(productId);
    
    // Update button state
    if (isInCompare) {
      compareBtn.classList.add('active');
      compareBtn.innerHTML = `
        <img src="../img/scales-active.svg" alt="Remove from comparison">
        <span>Fjern fra sammenligning</span>
      `;
    }
    
    // Add click handler
    compareBtn.addEventListener('click', function() {
      toggleCompare(productId, compareBtn);
    });
  }
}

// Toggle favorite status
function toggleFavorite(productId, button) {
  let favorites = JSON.parse(localStorage.getItem('favorites') || '[]');
  const isInFavorites = favorites.includes(productId);
  
  if (isInFavorites) {
    // Remove from favorites
    favorites = favorites.filter(id => id !== productId);
    button.classList.remove('active');
    button.innerHTML = `
      <img src="../img/favorite.svg" alt="Add to favorites">
      <span>Legg til favoritter</span>
    `;
    showToast('Produktet er fjernet fra favoritter');
  } else {
    // Add to favorites
    favorites.push(productId);
    button.classList.add('active');
    button.innerHTML = `
      <img src="../img/fill-heart.svg" alt="Remove from favorites">
      <span>Fjern fra favoritter</span>
    `;
    showToast('Produktet er lagt til i favoritter');
  }
  
  localStorage.setItem('favorites', JSON.stringify(favorites));
  
  // Update favorite counter if it exists
  const favoriteCounter = document.querySelector('.favorite-counter');
  if (favoriteCounter) {
    favoriteCounter.textContent = favorites.length;
  }
}

// Toggle compare status
function toggleCompare(productId, button) {
  let compareItems = JSON.parse(localStorage.getItem('compareItems') || '[]');
  const isInCompare = compareItems.includes(productId);
  
  if (isInCompare) {
    // Remove from compare
    compareItems = compareItems.filter(id => id !== productId);
    button.classList.remove('active');
    button.innerHTML = `
      <img src="../img/scales.svg" alt="Add to comparison">
      <span>Legg til sammenligning</span>
    `;
    showToast('Produktet er fjernet fra sammenligning');
  } else {
    // Add to compare
    if (compareItems.length >= 3) {
      showToast('Du kan sammenligne maksimalt 3 produkter samtidig. Fjern et produkt først.', 'error');
      return;
    }
    
    compareItems.push(productId);
    button.classList.add('active');
    button.innerHTML = `
      <img src="../img/scales-active.svg" alt="Remove from comparison">
      <span>Fjern fra sammenligning</span>
    `;
    showToast('Produktet er lagt til i sammenligning');
  }
  
  localStorage.setItem('compareItems', JSON.stringify(compareItems));
  
  // Update compare counter if it exists
  const compareCounter = document.querySelector('.compare-counter');
  if (compareCounter) {
    compareCounter.textContent = compareItems.length;
  }
}

// Load related products
async function loadRelatedProducts(categoryId) {
  try {
    const relatedProductsGrid = document.getElementById('relatedProductsGrid');
    if (!relatedProductsGrid) return;
    
    let products = [];
    
    try {
      // Try to get from API first
      const response = await fetch(`http://localhost:3000/api/products?category=${categoryId}&limit=4`);
      if (response.ok) {
        products = await response.json();
      } else {
        throw new Error('API not available');
      }
    } catch (e) {
      // Fallback to localStorage
      console.log('API not available for related products, using localStorage');
      const allProducts = JSON.parse(localStorage.getItem('neas_products') || '[]');
      products = allProducts
        .filter(p => p.category === categoryId)
        .slice(0, 4);
    }
    
    if (products.length === 0) {
      relatedProductsGrid.innerHTML = '<p>Ingen relaterte produkter funnet.</p>';
      return;
    }
    
    // Render related products
    relatedProductsGrid.innerHTML = products.map(product => `
      <div class="product-card" data-product-id="${product.id || product._id}">
        <div class="product-actions">
          <button class="scales-btn">
            <img src="../img/scales.svg" alt="Compare">
          </button>
          <button class="favorite-btn">
            <img src="../img/favorite.svg" alt="Add to favorites">
          </button>
        </div>
        <img src="${product.image || (product.images && product.images[0]) || '../img/placeholder.jpg'}" alt="${product.name}">
        <div class="product-info">
          <h3>${product.name}</h3>
          <div class="rating" data-rating="${product.rating || 0}">
            <div class="stars">
              <span class="star" data-value="1">☆</span>
              <span class="star" data-value="2">☆</span>
              <span class="star" data-value="3">☆</span>
              <span class="star" data-value="4">☆</span>
              <span class="star" data-value="5">☆</span>
            </div>
            <span class="count">(${product.ratingCount || 0})</span>
          </div>
          <p class="price">${product.price} kr</p>
        </div>
      </div>
    `).join('');
    
    // Add click event to related products
    const productCards = relatedProductsGrid.querySelectorAll('.product-card');
    productCards.forEach(card => {
      card.addEventListener('click', function(event) {
        const isButton = event.target.closest('.scales-btn') || event.target.closest('.favorite-btn');
        if (!isButton) {
          const productId = this.getAttribute('data-product-id');
          window.location.href = `product.html?id=${productId}`;
        }
      });
    });
    
  } catch (error) {
    console.error('Error loading related products:', error);
  }
}

// Show toast notification
function showToast(message, type = 'success') {
  // Check if toast container exists, create if not
  let toastContainer = document.querySelector('.toast-container');
  if (!toastContainer) {
    toastContainer = document.createElement('div');
    toastContainer.className = 'toast-container';
    document.body.appendChild(toastContainer);
    
    // Add styles if not already in stylesheet
    if (!document.querySelector('#toast-styles')) {
      const style = document.createElement('style');
      style.id = 'toast-styles';
      style.textContent = `
        .toast-container {
          position: fixed;
          bottom: 20px;
          right: 20px;
          z-index: 1000;
        }
        .toast {
          min-width: 250px;
          margin-top: 10px;
          padding: 15px 20px;
          border-radius: 4px;
          font-size: 14px;
          display: flex;
          align-items: center;
          box-shadow: 0 3px 10px rgba(0,0,0,0.15);
          transform: translateX(120%);
          transition: transform 0.3s ease;
        }
        .toast.success {
          background-color: #8BC34A;
          color: white;
        }
        .toast.error {
          background-color: #F44336;
          color: white;
        }
        .toast.show {
          transform: translateX(0);
        }
      `;
      document.head.appendChild(style);
    }
  }
  
  // Create toast element
  const toast = document.createElement('div');
  toast.className = `toast ${type}`;
  toast.textContent = message;
  
  // Add to container
  toastContainer.appendChild(toast);
  
  // Show with animation
  setTimeout(() => {
    toast.classList.add('show');
  }, 10);
  
  // Remove after delay
  setTimeout(() => {
    toast.classList.remove('show');
    setTimeout(() => {
      toast.remove();
    }, 300);
  }, 3000);
} 