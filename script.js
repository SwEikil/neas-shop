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
    const selectAllCheckbox = document.getElementById('selectAll');
    const deleteSelectedBtn = document.querySelector('.delete-selected');
    const favoritesList = document.querySelector('.favorites-list');
    const favoriteBtns = document.querySelectorAll('.favorite-btn');

    // Функція для перевірки та відображення порожнього стану
    function checkEmptyState() {
        const productCards = favoritesList.querySelectorAll('.product-card');
        const hasItems = productCards.length > 0;
        const existingEmptyMessage = favoritesList.querySelector('.favorites-empty');
        
        if (!hasItems) {
            if (!existingEmptyMessage) {
                const emptyMessage = document.createElement('div');
                emptyMessage.className = 'favorites-empty';
                emptyMessage.textContent = 'Du har ikke lagt til noen produkter i favorittene dine ennå!';
                favoritesList.appendChild(emptyMessage);
            }
            selectAllCheckbox.disabled = true;
            deleteSelectedBtn.style.visibility = 'hidden';
        } else {
            if (existingEmptyMessage) {
                existingEmptyMessage.remove();
            }
            selectAllCheckbox.disabled = false;
            deleteSelectedBtn.style.visibility = 'visible';
        }
    }

    // Відкриття модального вікна
    favoriteBtn.addEventListener('click', function(e) {
        e.preventDefault();
        favoritesModal.style.display = 'block';
        modalOverlay.style.display = 'block';
        document.body.style.overflow = 'hidden';
        checkEmptyState();
    });
    
    // Закриття модального вікна
    function closeModal() {
        favoritesModal.style.display = 'none';
        modalOverlay.style.display = 'none';
        document.body.style.overflow = '';
    }
    
    closeModalBtn.addEventListener('click', closeModal);
    modalOverlay.addEventListener('click', closeModal);
    
    // Вибір всіх товарів
    selectAllCheckbox.addEventListener('change', function() {
        const checkboxes = favoritesList.querySelectorAll('input[type="checkbox"]');
        checkboxes.forEach(checkbox => {
            checkbox.checked = this.checked;
        });
    });
    
    // Видалення вибраних товарів
    deleteSelectedBtn.addEventListener('click', function() {
        const selectedItems = favoritesList.querySelectorAll('input[type="checkbox"]:checked');
        selectedItems.forEach(item => {
            const card = item.closest('.product-card');
            const productId = card.dataset.productId;
            
            // Знаходимо відповідну картку в основному списку та оновлюємо її стан
            const mainCard = document.querySelector(`.product-card[data-product-id="${productId}"]`);
            if (mainCard) {
                mainCard.classList.remove('in-favorites');
                const heartIcon = mainCard.querySelector('.favorite-btn img');
                heartIcon.src = 'img/favorite.svg';
            }
            
            card.remove();
        });
        
        selectAllCheckbox.checked = false;
        checkEmptyState();
    });

    // Додавання/видалення з обраного
    document.addEventListener('click', function(e) {
        if (e.target.closest('.favorite-btn')) {
            e.stopPropagation();
            const btn = e.target.closest('.favorite-btn');
            const card = btn.closest('.product-card');
            const heartIcon = btn.querySelector('img');
            const productId = card.dataset.productId;
            
            // Check if the card is in favorites list
            const favoriteCard = favoritesList.querySelector(`.product-card[data-product-id="${productId}"]`);
            
            if (!favoriteCard) {
                // Add to favorites
                card.classList.add('in-favorites');
                heartIcon.src = 'img/fill-heart.svg';
                addToFavorites(card);
            } else {
                // Remove from favorites
                card.classList.remove('in-favorites');
                heartIcon.src = 'img/favorite.svg';
                removeFromFavorites(card);
            }
        }
    });

    // Додавання товару до списку обраного
    function addToFavorites(card) {
        const productId = card.dataset.productId;
        // Перевіряємо, чи товар вже не доданий
        const existingCard = favoritesList.querySelector(`.product-card[data-product-id="${productId}"]`);
        if (existingCard) return;

        const clone = card.cloneNode(true);
        const checkbox = document.createElement('input');
        checkbox.type = 'checkbox';
        clone.insertBefore(checkbox, clone.firstChild);

        // Update heart icon in the cloned card
        const clonedHeartIcon = clone.querySelector('.favorite-btn img');
        clonedHeartIcon.src = 'img/fill-heart.svg';

        favoritesList.appendChild(clone);
        checkEmptyState();
    }
    
    // Видалення товару зі списку обраного
    function removeFromFavorites(card) {
        const productId = card.dataset.productId;
        const favoriteCard = favoritesList.querySelector(`.product-card[data-product-id="${productId}"]`);
        if (favoriteCard) {
            favoriteCard.remove();
            
            // Update the main card's heart icon
            const mainCard = document.querySelector(`.product-card[data-product-id="${productId}"]`);
            if (mainCard) {
                mainCard.classList.remove('in-favorites');
                const heartIcon = mainCard.querySelector('.favorite-btn img');
                heartIcon.src = 'img/favorite.svg';
            }
            
            checkEmptyState();
        }
    }

    // Перевіряємо початковий стан
    checkEmptyState();
  });
  