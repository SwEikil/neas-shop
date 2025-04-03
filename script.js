// Åpne/lukke søkefelt
function toggleSearch() {
    const searchBar = document.getElementById('searchBar');
    if (searchBar.style.display === 'block') {
      searchBar.style.display = 'none';
    } else {
      searchBar.style.display = 'block';
    }
  }
  
  // Åpne/lukke mobilmeny
  function toggleMenu() {
    const navLinks = document.querySelector('.nav-links');
    navLinks.classList.toggle('show');
  }
  
  // Управління випадаючим меню пошуку
  document.addEventListener('DOMContentLoaded', function() {
    // Search Dropdown Logic
    const searchInput = document.querySelector('.search-input');
    const searchDropdown = document.getElementById('searchDropdown');
    
    if (searchInput && searchDropdown) {
        searchInput.addEventListener('focus', function() {
            searchDropdown.style.display = 'block';
        });
        
        document.addEventListener('click', function(event) {
            const isClickInside = searchInput.contains(event.target) || 
                                 searchDropdown.contains(event.target);
            
            if (!isClickInside) {
                searchDropdown.style.display = 'none';
            }
        });
        
        // Handle search input changes
        searchInput.addEventListener('input', function() {
            // Placeholder for search functionality
            // Will be implemented with actual search results later
        });
    }
    
    // Category Menu Dropdown Logic
    const categoryMenuButton = document.getElementById('categoryMenuButton');
    const categoryMenu = document.getElementById('categoryMenu');
    
    if (categoryMenuButton && categoryMenu) {
        categoryMenuButton.addEventListener('click', function(event) {
            event.stopPropagation();
            if (categoryMenu.style.display === 'block') {
                categoryMenu.style.display = 'none';
            } else {
                categoryMenu.style.display = 'block';
                // Close search dropdown if open
                if (searchDropdown) {
                    searchDropdown.style.display = 'none';
                }
            }
        });
        
        // Close category menu when clicking outside
        document.addEventListener('click', function(event) {
            const isClickInside = categoryMenuButton.contains(event.target) || 
                                 categoryMenu.contains(event.target);
            
            if (!isClickInside && categoryMenu.style.display === 'block') {
                categoryMenu.style.display = 'none';
            }
        });
        
        // Keep menu open when hovering over button or menu
        categoryMenuButton.addEventListener('mouseover', function() {
            categoryMenu.style.display = 'block';
        });
        
        categoryMenu.addEventListener('mouseover', function() {
            categoryMenu.style.display = 'block';
        });
        
        // Close menu when mouse leaves both button and menu
        const handleMouseLeave = function(event) {
            const relatedTarget = event.relatedTarget;
            if (!categoryMenuButton.contains(relatedTarget) && !categoryMenu.contains(relatedTarget)) {
                categoryMenu.style.display = 'none';
            }
        };
        
        categoryMenuButton.addEventListener('mouseleave', handleMouseLeave);
        categoryMenu.addEventListener('mouseleave', handleMouseLeave);
    }
  });
  
  // Банер слайдер
  document.addEventListener('DOMContentLoaded', function() {
    const slides = document.querySelectorAll('.banner-slide');
    const indicators = document.querySelectorAll('.indicator');
    const prevButton = document.querySelector('.banner-prev');
    const nextButton = document.querySelector('.banner-next');
    let currentSlide = 0;
    let slideInterval;

    function showSlide(index) {
        slides.forEach(slide => slide.classList.remove('active'));
        indicators.forEach(indicator => indicator.classList.remove('active'));
        
        slides[index].classList.add('active');
        indicators[index].classList.add('active');
    }

    function nextSlide() {
        currentSlide = (currentSlide + 1) % slides.length;
        showSlide(currentSlide);
    }

    function prevSlide() {
        currentSlide = (currentSlide - 1 + slides.length) % slides.length;
        showSlide(currentSlide);
    }

    function startSlideshow() {
        slideInterval = setInterval(nextSlide, 10000); // 10 секунд
    }

    function resetSlideshow() {
        clearInterval(slideInterval);
        startSlideshow();
    }

    // Обробники подій для кнопок
    prevButton.addEventListener('click', () => {
        prevSlide();
        resetSlideshow();
    });

    nextButton.addEventListener('click', () => {
        nextSlide();
        resetSlideshow();
    });

    // Обробники подій для індикаторів
    indicators.forEach((indicator, index) => {
        indicator.addEventListener('click', () => {
            currentSlide = index;
            showSlide(currentSlide);
            resetSlideshow();
        });
    });

    // Запуск автоматичного перемикання
    startSlideshow();
  });
  
  // Product Grid Show More/Less Functionality
  document.addEventListener('DOMContentLoaded', function() {
    const productSections = document.querySelectorAll('.product-section');
    
    productSections.forEach(section => {
      const grid = section.querySelector('.product-grid');
      const showMoreBtn = section.querySelector('.show-more-btn');
      
      if (showMoreBtn && grid) {
        showMoreBtn.addEventListener('click', () => {
          grid.classList.toggle('expanded');
          showMoreBtn.classList.toggle('expanded');
        });
      }
    });
  });
  
  // Rating System
  document.addEventListener('DOMContentLoaded', function() {
    const ratings = document.querySelectorAll('.rating');
    
    ratings.forEach(rating => {
      const stars = rating.querySelectorAll('.star');
      const currentRating = parseInt(rating.getAttribute('data-rating'));
      const countSpan = rating.querySelector('.count');
      
      // Update initial stars display
      updateStars(rating, currentRating);
      
      // Add hover effect
      stars.forEach(star => {
        star.addEventListener('mouseover', () => {
          const value = parseInt(star.getAttribute('data-value'));
          updateStars(rating, value);
        });
        
        star.addEventListener('mouseout', () => {
          const currentRating = parseInt(rating.getAttribute('data-rating'));
          updateStars(rating, currentRating);
        });
        
        star.addEventListener('click', () => {
          // Check if user is logged in (you need to implement this)
          const isLoggedIn = checkIfUserIsLoggedIn();
          
          if (!isLoggedIn) {
            alert('Vennligst logg inn for å gi en vurdering');
            return;
          }
          
          const value = parseInt(star.getAttribute('data-value'));
          const currentRating = parseInt(rating.getAttribute('data-rating'));
          const count = parseInt(countSpan.textContent.match(/\d+/)[0]);
          
          // Update rating
          rating.setAttribute('data-rating', value);
          
          // Update count if it's the first rating
          if (currentRating === 0) {
            countSpan.textContent = `(1)`;
          }
          
          // Here you would typically send the rating to your backend
          saveRating(value);
        });
      });
    });
  });
  
  function updateStars(rating, value) {
    const stars = rating.querySelectorAll('.star');
    stars.forEach((star, index) => {
      if (index < value) {
        star.textContent = '★';
      } else {
        star.textContent = '☆';
      }
    });
  }
  
  // Placeholder function - replace with actual implementation
  function checkIfUserIsLoggedIn() {
    // This should check your authentication system
    return false; // For testing purposes
  }
  
  // Placeholder function - replace with actual implementation
  function saveRating(value) {
    // This should send the rating to your backend
    console.log('Rating saved:', value);
  }
  
  // Favorites Functionality
  document.addEventListener('DOMContentLoaded', function() {
    const favoritesModal = document.getElementById('favoritesModal');
    const modalOverlay = document.getElementById('modalOverlay');
    const favoriteBtn = document.querySelector('.nav-item a[href="#"]');
    const closeModalBtn = document.querySelector('.close-modal');
    const selectAllBtn = document.querySelector('.select-all-btn');
    const clearListBtn = document.querySelector('.clear-list');
    const favoritesList = document.querySelector('.favorites-list');
    
    // Open modal
    favoriteBtn.addEventListener('click', function(e) {
        e.preventDefault();
        favoritesModal.style.display = 'block';
        modalOverlay.style.display = 'block';
        document.body.style.overflow = 'hidden';
        updateSelectAllButton();
    });
    
    // Close modal
    function closeModal() {
        favoritesModal.style.display = 'none';
        modalOverlay.style.display = 'none';
        document.body.style.overflow = '';
    }
    
    closeModalBtn.addEventListener('click', closeModal);
    modalOverlay.addEventListener('click', closeModal);
    
    // Clear list button functionality
    document.querySelector('.clear-list').addEventListener('click', function() {
        const cards = favoritesList.querySelectorAll('.product-card');
        const selectedCards = favoritesList.querySelectorAll('.select-btn img[src*="Check square.svg"]');
        
        if (selectedCards.length > 0) {
            // Remove only selected cards
            selectedCards.forEach(img => {
                const card = img.closest('.product-card');
                const productId = card.dataset.productId;
                const mainCard = document.querySelector(`.product-card[data-product-id="${productId}"]`);
                if (mainCard) {
                    mainCard.classList.remove('in-favorites');
                    const heartIcon = mainCard.querySelector('.favorite-btn img');
                    heartIcon.src = 'img/favorite.svg';
                }
                card.remove();
            });
        } else {
            // Remove all cards
            cards.forEach(card => {
                const productId = card.dataset.productId;
                const mainCard = document.querySelector(`.product-card[data-product-id="${productId}"]`);
                if (mainCard) {
                    mainCard.classList.remove('in-favorites');
                    const heartIcon = mainCard.querySelector('.favorite-btn img');
                    heartIcon.src = 'img/favorite.svg';
                }
                card.remove();
            });
        }
        updateSelectAllButton();
    });
    
    // Select all button functionality
    document.querySelector('.select-all-btn').addEventListener('click', function() {
        const selectAllImg = this.querySelector('img');
        const isAllSelected = selectAllImg.src.includes('Check square.svg');
        const selectBtns = favoritesList.querySelectorAll('.select-btn');
        
        if (isAllSelected) {
            // Deselect all
            selectAllImg.src = 'img/Square.svg';
            selectBtns.forEach(btn => {
                btn.querySelector('img').src = 'img/Square.svg';
            });
        } else {
            // Select all
            selectAllImg.src = 'img/Check square.svg';
            selectBtns.forEach(btn => {
                btn.querySelector('img').src = 'img/Check square.svg';
            });
        }
    });
    
    // Update select all button state
    function updateSelectAllButton() {
        const selectBtns = favoritesList.querySelectorAll('.select-btn');
        if (selectBtns.length === 0) {
            selectAllBtn.querySelector('img').src = 'img/Square.svg';
            return;
        }
        
        const hasSelected = Array.from(selectBtns).some(btn => 
            btn.querySelector('img').src.includes('Check square.svg')
        );
        
        const selectAllImg = selectAllBtn.querySelector('img');
        selectAllImg.src = hasSelected ? 'img/Check square.svg' : 'img/Square.svg';
    }
    
    // Add to favorites
    function addToFavorites(card) {
        const productId = card.dataset.productId;
        const existingCard = favoritesList.querySelector(`.product-card[data-product-id="${productId}"]`);
        if (existingCard) return;

        const clone = card.cloneNode(true);
        
        // Create image container
        const productImage = clone.querySelector('img');
        const imageContainer = document.createElement('div');
        imageContainer.className = 'product-image-container';
        
        // Move image to container
        imageContainer.appendChild(productImage.cloneNode(true));
        productImage.replaceWith(imageContainer);
        
        // Add product description if not exists
        if (!clone.querySelector('.product-description')) {
            const description = document.createElement('div');
            description.className = 'product-description';
            description.textContent = 'Short description';
            clone.querySelector('.product-info').insertBefore(description, clone.querySelector('.price'));
        }
        
        // Replace scales button with delete button
        const scalesBtn = clone.querySelector('.scales-btn');
        if (scalesBtn) {
            const deleteBtn = document.createElement('button');
            deleteBtn.className = 'delete-btn';
            deleteBtn.innerHTML = '<img src="img/Trash 2.svg" alt="Delete">';
            deleteBtn.addEventListener('click', function() {
                clone.remove();
                card.classList.remove('in-favorites');
                const heartIcon = card.querySelector('.favorite-btn img');
                heartIcon.src = 'img/favorite.svg';
                updateSelectAllButton();
            });
            scalesBtn.replaceWith(deleteBtn);
        }

        // Replace heart icon with checkbox
        const favoriteBtn = clone.querySelector('.favorite-btn');
        if (favoriteBtn) {
            const selectBtn = document.createElement('button');
            selectBtn.className = 'select-btn';
            selectBtn.innerHTML = '<img src="img/Square.svg" alt="Select">';
            selectBtn.addEventListener('click', function() {
                const img = this.querySelector('img');
                img.src = img.src.includes('Square.svg') ? 'img/Check square.svg' : 'img/Square.svg';
                updateSelectAllButton();
            });
            favoriteBtn.replaceWith(selectBtn);
        }

        // Add purchase button
        const purchaseBtn = document.createElement('button');
        purchaseBtn.className = 'purchase-btn';
        purchaseBtn.innerHTML = '<img src="img/shopping-trolley-grean.svg" alt="Buy">';
        clone.appendChild(purchaseBtn);

        favoritesList.appendChild(clone);
        updateSelectAllButton();
    }

    // Handle favorites button clicks
    document.addEventListener('click', function(e) {
        if (e.target.closest('.favorite-btn')) {
            e.stopPropagation();
            const btn = e.target.closest('.favorite-btn');
            const card = btn.closest('.product-card');
            const heartIcon = btn.querySelector('img');
            const productId = card.dataset.productId;
            
            const favoriteCard = favoritesList.querySelector(`.product-card[data-product-id="${productId}"]`);
            
            if (!favoriteCard) {
                card.classList.add('in-favorites');
                heartIcon.src = 'img/fill-heart.svg';
                addToFavorites(card);
            } else {
                card.classList.remove('in-favorites');
                heartIcon.src = 'img/favorite.svg';
                favoriteCard.remove();
                updateSelectAllButton();
            }
        }
    });
  });
  
  // Compare Functionality
  document.addEventListener('DOMContentLoaded', function() {
    const compareModal = document.getElementById('compareModal');
    const compareLink = document.getElementById('compareLink');
    const compareCounter = document.querySelector('.compare-counter');
    const compareContainer = document.querySelector('.compare-table-container');
    let compareItems = [];

    // Open compare modal
    compareLink.addEventListener('click', function(e) {
        e.preventDefault();
        compareModal.classList.add('active');
        document.body.style.overflow = 'hidden';
    });

    // Close compare modal
    document.addEventListener('click', function(e) {
        if (e.target === compareModal) {
            compareModal.classList.remove('active');
            document.body.style.overflow = '';
        }
    });

    // Handle compare button clicks
    document.addEventListener('click', function(e) {
        const scalesBtn = e.target.closest('.scales-btn');
        if (!scalesBtn) return;

        e.stopPropagation();
        const card = scalesBtn.closest('.product-card');
        const productId = card.dataset.productId;
        
        if (scalesBtn.classList.contains('active')) {
            // Remove from compare
            removeFromCompare(productId);
            scalesBtn.classList.remove('active');
        } else {
            // Add to compare
            if (compareItems.length >= 4) {
                alert('Du kan sammenligne maksimalt 4 produkter');
                return;
            }
            addToCompare(card);
            scalesBtn.classList.add('active');
        }
        
        updateCompareCounter();
    });

    // Add to compare
    function addToCompare(card) {
        const productId = card.dataset.productId;
        const existingCard = document.querySelector(`.compare-table-container .product-card[data-product-id="${productId}"]`);
        if (existingCard) return;

        const clone = card.cloneNode(true);
        
        // Create image container
        const productImage = clone.querySelector('img');
        const imageContainer = document.createElement('div');
        imageContainer.className = 'product-image-container';
        
        // Move image to container
        imageContainer.appendChild(productImage.cloneNode(true));
        productImage.replaceWith(imageContainer);
        
        // Add product description if not exists
        if (!clone.querySelector('.product-description')) {
            const description = document.createElement('div');
            description.className = 'product-description';
            description.textContent = 'Short description';
            clone.querySelector('.product-info').insertBefore(description, clone.querySelector('.price'));
        }
        
        // Replace heart button with delete button
        const favoriteBtn = clone.querySelector('.favorite-btn');
        if (favoriteBtn) {
            const deleteBtn = document.createElement('button');
            deleteBtn.className = 'delete-btn';
            deleteBtn.innerHTML = '<img src="img/Trash 2.svg" alt="Delete">';
            deleteBtn.addEventListener('click', function() {
                clone.remove();
                card.classList.remove('in-compare');
                const scalesIcon = card.querySelector('.scales-btn img');
                scalesIcon.src = 'img/scales.svg';
                updateCompareCounter();
            });
            favoriteBtn.replaceWith(deleteBtn);
        }

        // Add purchase button
        const purchaseBtn = document.createElement('button');
        purchaseBtn.className = 'purchase-btn';
        purchaseBtn.innerHTML = '<img src="img/shopping-trolley-grean.svg" alt="Buy">';
        clone.appendChild(purchaseBtn);

        document.querySelector('.compare-table-container').appendChild(clone);
        updateCompareCounter();
    }

    // Remove from compare
    function removeFromCompare(productId) {
        compareItems = compareItems.filter(item => item.id !== productId);
        const itemToRemove = compareContainer.querySelector(`[data-product-id="${productId}"]`);
        if (itemToRemove) itemToRemove.remove();

        // Update scales button state in main product list
        const mainScalesBtn = document.querySelector(`.product-card[data-product-id="${productId}"] .scales-btn`);
        if (mainScalesBtn) mainScalesBtn.classList.remove('active');
        
        updateCompareCounter();
    }

    // Render compare item
    function renderCompareItem(product) {
        const itemHTML = `
            <div class="compare-product-card" data-product-id="${product.id}">
                <div class="compare-product-actions">
                    <button class="trash-btn" onclick="removeFromCompare('${product.id}')">
                        <img src="img/Trash 2.svg" alt="Remove">
                    </button>
                    <button class="compare-favorite-btn">
                        <img src="img/favorite.svg" alt="Add to favorites">
                    </button>
                </div>
                <img src="${product.image}" alt="${product.name}" class="compare-product-image">
                <div class="compare-product-info">
                    <h3 class="compare-product-name">${product.name}</h3>
                    <p class="compare-product-price">${product.price}</p>
                </div>
                <div class="compare-product-specs">
                    <div class="compare-product-spec">
                        <span class="compare-product-spec-label">Nettomål uten emballasje (D x B x H)</span>
                        <span class="compare-product-spec-value">${product.specs.dimensions}</span>
                    </div>
                    <div class="compare-product-spec">
                        <span class="compare-product-spec-label">Bruttomål med emballasje (D x B x H)</span>
                        <span class="compare-product-spec-value">${product.specs.packageDimensions}</span>
                    </div>
                    <div class="compare-product-spec">
                        <span class="compare-product-spec-label">Nettovekt</span>
                        <span class="compare-product-spec-value">${product.specs.weight}</span>
                    </div>
                    <div class="compare-product-spec">
                        <span class="compare-product-spec-label">Bruttovekt</span>
                        <span class="compare-product-spec-value">${product.specs.packageWeight}</span>
                    </div>
                    <div class="compare-product-spec">
                        <span class="compare-product-spec-label">Materiale</span>
                        <span class="compare-product-spec-value">${product.specs.material}</span>
                    </div>
                    <div class="compare-product-spec">
                        <span class="compare-product-spec-label">Primærfarge</span>
                        <span class="compare-product-spec-value">${product.specs.primaryColor}</span>
                    </div>
                    <div class="compare-product-spec">
                        <span class="compare-product-spec-label">Sekundærfarger</span>
                        <span class="compare-product-spec-value">${product.specs.secondaryColors}</span>
                    </div>
                </div>
            </div>
        `;
        compareContainer.insertAdjacentHTML('beforeend', itemHTML);
    }

    // Update compare counter
    function updateCompareCounter() {
        const count = compareItems.length;
        compareCounter.textContent = count;
        compareCounter.classList.toggle('active', count > 0);
    }

    // Clear compare list
    document.querySelector('.compare-clear').addEventListener('click', function() {
        compareItems.forEach(item => {
            const mainScalesBtn = document.querySelector(`.product-card[data-product-id="${item.id}"] .scales-btn`);
            if (mainScalesBtn) mainScalesBtn.classList.remove('active');
        });
        compareItems = [];
        compareContainer.innerHTML = '';
        updateCompareCounter();
    });

    // Share compare list
    document.querySelector('.compare-share').addEventListener('click', function() {
        // Implementation for sharing functionality
        console.log('Share compare list:', compareItems);
    });
  });
  