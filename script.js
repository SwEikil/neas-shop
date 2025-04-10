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
  
  // Додаємо функцію для примусового оновлення DOM
  function forceReflow(element) {
    // Викликає перемалювання елемента шляхом читання його властивості, яка вимагає обчислення стилів
    void element.offsetHeight;
  }
  
  // Favorites Functionality
  document.addEventListener('DOMContentLoaded', function() {
    const favoritesModal = document.getElementById('favoritesModal');
    const modalOverlay = document.getElementById('modalOverlay');
    const favoriteBtn = document.querySelector('.nav-item a img[src*="favorite.svg"]').closest('a');
    const closeModalBtn = document.querySelector('.close-modal');
    const favoritesList = document.querySelector('.favorites-list');
    
    // Функції
    function removeFromFavorites(card, mainCard) {
        const productId = card.dataset.productId || (mainCard ? mainCard.dataset.productId : null);
        
        console.log('Видаляємо з улюблених картку з ID:', productId);
        
        // Знаходимо і оновлюємо головну картку, якщо її не передано
        if (!mainCard && productId) {
            mainCard = document.querySelector(`.product-card[data-product-id="${productId}"]`);
        }
        
        // Оновлюємо стан головної картки
        if (mainCard) {
            console.log('Оновлюємо стан головної картки, видаляємо клас in-favorites');
            
            // Видаляємо клас in-favorites
            mainCard.classList.remove('in-favorites');
            
            // Знаходимо і оновлюємо іконку серця
            const heartIcon = mainCard.querySelector('.favorite-btn img');
            if (heartIcon) {
                // Встановлюємо правильне зображення
                heartIcon.src = 'img/favorite.svg';
                console.log('Змінено src іконки серця на favorite.svg');
            }
        } else {
            console.warn('Не знайдено головну картку для ID:', productId);
        }
        
        // Видаляємо картку з улюблених
        if (card) {
            card.remove();
            console.log('Картку видалено з улюблених');
        }
        
        updateSelectAllButton();
        checkEmptyState();
    }
    
    function updateSelectAllButton() {
        const selectAllBtn = document.querySelector('.select-all-btn');
        if (!selectAllBtn) return;

        // Отримуємо всі кнопки вибору в списку улюблених
        const selectBtns = favoritesList.querySelectorAll('.select-btn');
        
        // Отримуємо всі вибрані кнопки (ті, що мають зображення з Check square)
        const selectedBtns = favoritesList.querySelectorAll('.select-btn img[src*="Check square.svg"]');
        
        // Отримуємо зображення кнопки Marker alle
        const selectAllImg = selectAllBtn.querySelector('img');
        
        // Встановлюємо правильний стан кнопки:
        // - Якщо в списку є елементи і всі вони вибрані - показуємо Check square
        // - В іншому випадку показуємо Square
        if (selectBtns.length > 0 && selectBtns.length === selectedBtns.length) {
            selectAllImg.src = 'img/Check square.svg';
        } else {
            selectAllImg.src = 'img/Square.svg';
        }
    }
    
    function checkEmptyState() {
        const emptyState = document.querySelector('.empty-state');
        const productCards = favoritesList.querySelectorAll('.product-card');
        
        if (productCards.length === 0) {
            if (!emptyState) {
                const emptyStateDiv = document.createElement('div');
                emptyStateDiv.className = 'empty-state';
                emptyStateDiv.textContent = 'Du har ikke lagt til noen produkter i favorittene dine ennå';
                favoritesList.appendChild(emptyStateDiv);
            }
        } else if (emptyState) {
            emptyState.remove();
        }
    }
    
    function addToFavorites(card) {
        const productId = card.dataset.productId;
        const existingCard = favoritesList.querySelector(`.product-card[data-product-id="${productId}"]`);
        if (existingCard) return;

        console.log('Додаємо в улюблене картку з ID:', productId);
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
            deleteBtn.addEventListener('click', function(e) {
                e.stopPropagation();
                console.log('Натиснуто кнопку видалення для картки з ID:', productId);
                
                // Знаходимо відповідну картку в головному списку
                const mainCard = document.querySelector(`.product-card[data-product-id="${productId}"]`);
                
                // Змінюємо стан картки в головному списку
                if (mainCard) {
                    console.log('Знайдено головну картку, оновлюємо стан');
                    
                    // Видаляємо клас in-favorites
                    mainCard.classList.remove('in-favorites');
                    
                    // Знаходимо і оновлюємо іконку серця
                    const heartIcon = mainCard.querySelector('.favorite-btn img');
                    if (heartIcon) {
                        // Встановлюємо правильне зображення
                        heartIcon.src = 'img/favorite.svg';
                        console.log('Змінено src іконки серця на favorite.svg');
                    }
                }
                
                // Видаляємо картку з улюблених
                clone.remove();
                console.log('Картку видалено з улюблених');
                
                // Оновлюємо стан інтерфейсу
                updateSelectAllButton();
                checkEmptyState();
            });
            scalesBtn.replaceWith(deleteBtn);
        }

        // Replace heart icon with select button
        const favoriteBtn = clone.querySelector('.favorite-btn');
        if (favoriteBtn) {
            const selectBtn = document.createElement('button');
            selectBtn.className = 'select-btn';
            selectBtn.innerHTML = '<img src="img/Square.svg" alt="Select">';
            selectBtn.addEventListener('click', function(e) {
                e.stopPropagation();
                
                // Змінюємо стан кнопки вибору
                const img = this.querySelector('img');
                const isSelected = img.src.includes('Check square.svg');
                
                // Змінюємо іконку на протилежну
                img.src = isSelected ? 'img/Square.svg' : 'img/Check square.svg';
                
                // Оновлюємо стан кнопки "Marker alle"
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
        checkEmptyState();
    }
    
    // Open modal
    if (favoriteBtn) {
        favoriteBtn.addEventListener('click', function(e) {
            e.preventDefault();
            favoritesModal.style.display = 'block';
            modalOverlay.style.display = 'block';
            document.body.style.overflow = 'hidden';
            updateSelectAllButton();
        });
    }
    
    // Close modal
    function closeModal() {
        favoritesModal.style.display = 'none';
        modalOverlay.style.display = 'none';
        document.body.style.overflow = '';
    }
    
    if (closeModalBtn) {
        closeModalBtn.addEventListener('click', closeModal);
    }
    
    if (modalOverlay) {
        modalOverlay.addEventListener('click', closeModal);
    }
    
    // Select all button functionality
    const selectAllBtn = document.querySelector('.select-all-btn');
    if (selectAllBtn) {
        selectAllBtn.addEventListener('click', function() {
            // Отримуємо всі кнопки вибору в списку улюблених
            const selectBtns = favoritesList.querySelectorAll('.select-btn');
            if (selectBtns.length === 0) return; // Якщо немає кнопок, нічого не робимо
            
            // Підраховуємо кількість вже вибраних елементів
            const selectedBtns = favoritesList.querySelectorAll('.select-btn img[src*="Check square.svg"]');
            
            // Визначаємо дію: якщо всі елементи вже вибрані - знімаємо вибір,
            // інакше - вибираємо всі
            const shouldSelect = selectedBtns.length !== selectBtns.length;
            
            // Застосовуємо вибрану дію до всіх елементів
            selectBtns.forEach(btn => {
                const img = btn.querySelector('img');
                if (img) {
                    img.src = shouldSelect ? 'img/Check square.svg' : 'img/Square.svg';
                }
            });
            
            // Оновлюємо іконку кнопки "Marker alle" відповідно до дії
            const selectAllImg = this.querySelector('img');
            selectAllImg.src = shouldSelect ? 'img/Check square.svg' : 'img/Square.svg';
        });
    }
    
    // Handle favorites button clicks
    document.addEventListener('click', function(e) {
        if (e.target.closest('.favorite-btn')) {
            e.preventDefault();
            e.stopPropagation();
            const btn = e.target.closest('.favorite-btn');
            const card = btn.closest('.product-card');
            const heartIcon = btn.querySelector('img');
            const productId = card.dataset.productId;
            
            console.log('Натиснуто кнопку улюблених для ID:', productId);
            
            const favoriteCard = favoritesList.querySelector(`.product-card[data-product-id="${productId}"]`);
            
            if (!favoriteCard) {
                // Додаємо в улюблене
                console.log('Додаємо клас in-favorites');
                card.classList.add('in-favorites');
                
                // Встановлюємо правильне зображення
                heartIcon.src = 'img/fill-heart.svg';
                console.log('Змінено src іконки серця на fill-heart.svg');
                
                addToFavorites(card);
            } else {
                // Видаляємо з улюбленого
                console.log('Видаляємо клас in-favorites');
                card.classList.remove('in-favorites');
                
                // Встановлюємо правильне зображення
                heartIcon.src = 'img/favorite.svg';
                console.log('Змінено src іконки серця на favorite.svg');
                
                favoriteCard.remove();
                updateSelectAllButton();
                checkEmptyState();
            }
        }
    });
    
    // Clear list button functionality
    const clearListBtn = document.querySelector('.clear-list');
    if (clearListBtn) {
        clearListBtn.addEventListener('click', function() {
            console.log('Натиснуто кнопку "Slett liste"');
            
            const selectedCards = favoritesList.querySelectorAll('.select-btn img[src*="Check square.svg"]');
            console.log('Вибрано карток:', selectedCards.length);
            
            if (selectedCards.length > 0) {
                // Remove only selected cards
                console.log('Видаляємо тільки вибрані картки');
                selectedCards.forEach(img => {
                    const card = img.closest('.product-card');
                    if (!card) return;
                    
                    const productId = card.dataset.productId;
                    console.log('Видаляємо картку з ID:', productId);
                    
                    // Оновлюємо стан кнопки серця в головному списку
                    const mainCard = document.querySelector(`.product-card[data-product-id="${productId}"]`);
                    if (mainCard) {
                        console.log('Видаляємо клас in-favorites для картки', productId);
                        mainCard.classList.remove('in-favorites');
                        
                        // Знаходимо і оновлюємо іконку серця
                        const heartIcon = mainCard.querySelector('.favorite-btn img');
                        if (heartIcon) {
                            // Встановлюємо правильне зображення
                            heartIcon.src = 'img/favorite.svg';
                            console.log('Змінено src іконки серця на favorite.svg');
                        }
                    }
                    card.remove();
                });
            } else {
                // Remove all cards
                console.log('Видаляємо всі картки, оскільки жодна не вибрана');
                const allCards = favoritesList.querySelectorAll('.product-card');
                allCards.forEach(card => {
                    const productId = card.dataset.productId;
                    console.log('Видаляємо картку з ID:', productId);
                    
                    // Оновлюємо стан кнопки серця в головному списку
                    const mainCard = document.querySelector(`.product-card[data-product-id="${productId}"]`);
                    if (mainCard) {
                        console.log('Видаляємо клас in-favorites для картки', productId);
                        mainCard.classList.remove('in-favorites');
                        
                        // Знаходимо і оновлюємо іконку серця
                        const heartIcon = mainCard.querySelector('.favorite-btn img');
                        if (heartIcon) {
                            // Встановлюємо правильне зображення
                            heartIcon.src = 'img/favorite.svg';
                            console.log('Змінено src іконки серця на favorite.svg');
                        }
                    }
                    card.remove();
                });
            }
            
            updateSelectAllButton();
            checkEmptyState();
        });
    }

    // Ініціалізувати стан при завантаженні
    checkEmptyState();
    
    // Переконуємося, що всі картки в головному списку мають правильні іконки
    function updateAllHeartIcons() {
        // Знаходимо всі картки з класом in-favorites
        const favoriteCards = document.querySelectorAll('.product-card.in-favorites');
        console.log(`Знайдено ${favoriteCards.length} карток з класом in-favorites`);
        
        // Перевіряємо, чи правильно відображаються іконки
        favoriteCards.forEach(card => {
            const heartIcon = card.querySelector('.favorite-btn img');
            if (heartIcon) {
                heartIcon.src = 'img/fill-heart.svg';
                console.log('Оновлено іконку серця для картки в головному списку');
            }
        });
        
        // Інші картки повинні мати іконку favorite.svg
        const regularCards = document.querySelectorAll('.product-card:not(.in-favorites)');
        regularCards.forEach(card => {
            const heartIcon = card.querySelector('.favorite-btn img');
            if (heartIcon && heartIcon.src.includes('fill-heart.svg')) {
                heartIcon.src = 'img/favorite.svg';
                console.log('Виправлено неправильну іконку серця для звичайної картки');
            }
        });
    }
    
    // Викликаємо функцію оновлення іконок при завантаженні сторінки та після кожного відкриття модального вікна
    updateAllHeartIcons();
    
    // Додаємо оновлення іконок при відкритті модального вікна
    if (favoriteBtn) {
        favoriteBtn.addEventListener('click', function(e) {
            // Існуючий код для відкриття модального вікна
            e.preventDefault();
            favoritesModal.style.display = 'block';
            modalOverlay.style.display = 'block';
            document.body.style.overflow = 'hidden';
            
            // Оновлюємо іконки при кожному відкритті модального вікна
            updateAllHeartIcons();
            updateSelectAllButton();
        });
    }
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
  