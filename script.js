// Import header and footer scripts
import './styles/header.js';
import './styles/footer.js';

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

    // Додавання обробників подій для відкриття модального вікна детального перегляду товару
    const productCards = document.querySelectorAll('.product-card');
    const productModal = document.getElementById('productModal');
    const modalOverlay = document.getElementById('modalOverlay');
    const closeProductModalBtn = document.querySelector('#productModal .close-modal');
    
    if (productCards && modalOverlay) {
      productCards.forEach(card => {
        // Додаємо обробник кліку на всю карточку товару, крім кнопок
        card.addEventListener('click', (event) => {
          // Перевіряємо, що клік не по кнопках scale або favorite
          const isButton = event.target.closest('.scales-btn') || event.target.closest('.favorite-btn');
          if (!isButton) {
            const productId = card.getAttribute('data-product-id');
            openProductModal(productId);
          }
        });
      });
    }

    // Обробники подій для кнопок кількості товару
    const quantityMinusBtn = document.querySelector('.quantity-btn.minus');
    const quantityPlusBtn = document.querySelector('.quantity-btn.plus');
    const quantityInput = document.querySelector('.quantity-input');

    if (quantityMinusBtn && quantityInput) {
      quantityMinusBtn.addEventListener('click', function() {
        let quantity = parseInt(quantityInput.value);
        if (quantity > 1) {
          quantityInput.value = quantity - 1;
        }
      });
    }

    if (quantityPlusBtn && quantityInput) {
      quantityPlusBtn.addEventListener('click', function() {
        let quantity = parseInt(quantityInput.value);
        if (quantity < 99) {
          quantityInput.value = quantity + 1;
        }
      });
    }

    // Обробники подій для кнопок у модальному вікні
    const addToCartBtn = document.querySelector('.add-to-cart-btn');
    const modalFavoriteBtn = document.querySelector('.product-modal-favorite-btn');
    const modalCompareBtn = document.querySelector('.product-modal-compare-btn');
    let currentProductId = null;

    if (addToCartBtn) {
      // Додаємо позначку, що кнопка вже має обробник
      addToCartBtn._hasCartEventListener = true;
      
      addToCartBtn.addEventListener('click', function() {
        // Логіка додавання товару в кошик, якщо є екземпляр корзини
        if (window.cart) {
          // Якщо це модальне вікно
          const modalName = document.getElementById('productModalName').textContent;
          const modalPrice = document.getElementById('productModalPrice').textContent;
          const modalImage = document.getElementById('productModalImage').src;
          
          // Отримуємо кількість товару з модального вікна
          const quantityInput = document.querySelector('.quantity-input');
          const quantity = quantityInput ? parseInt(quantityInput.value, 10) : 1;
          
          // Додаємо товар до корзини
          const product = {
            id: currentProductId,
            name: modalName,
            price: parseFloat(modalPrice.replace(/[^0-9,]/g, '').replace(',', '.')),
            image: modalImage,
            quantity: quantity
          };
          
          // Додаємо товар до корзини
          cart.addToCart(product);
          
          // Закриваємо модальне вікно після додавання в кошик
          closeProductModal();
        } else {
          // Старий спосіб, якщо корзина не ініціалізована
          alert('Produktet er lagt i handlekurven!');
        }
      });
    }

    if (modalFavoriteBtn) {
      modalFavoriteBtn.addEventListener('click', function(event) {
        // Запобігаємо стандартній поведінці, якщо потрібно
        event.preventDefault();
        event.stopPropagation();
        
        console.log('Клік по кнопці Fjern fra favoritter / Legg til favoritter');
        
        if (currentProductId) {
          console.log('Клік по кнопці Fjern fra favoritter / Legg til favoritter');
          
          // Знаходимо відповідні елементи
          const mainCard = document.querySelector(`.product-card[data-product-id="${currentProductId}"]`);
          if (!mainCard) {
            console.error('Не знайдено картку товару за ID:', currentProductId);
            return;
          }
          
          // Перевіряємо поточний стан улюблених
          const isInFavorites = mainCard.classList.contains('in-favorites');
          console.log('Поточний стан in-favorites:', isInFavorites);
          
          if (isInFavorites) {
            // ВИДАЛЕННЯ З УЛЮБЛЕНИХ
            console.log('Видаляємо товар з улюблених');
            
            // 1. Видаляємо клас з основної картки
            mainCard.classList.remove('in-favorites');
            
            // 2. Змінюємо іконку на картці товару
            const cardHeartIcon = mainCard.querySelector('.favorite-btn img');
            if (cardHeartIcon) {
              cardHeartIcon.src = 'img/favorite.svg';
              console.log('Змінено іконку на картці на порожнє серце');
            }
            
            // 3. Видаляємо картку з списку улюблених
            const favoriteCard = document.querySelector(`.favorites-list .product-card[data-product-id="${currentProductId}"]`);
            if (favoriteCard) {
              favoriteCard.remove();
              console.log('Видалено картку з списку улюблених');
            }
            
            // Оновлюємо інтерфейс 
            updateSelectAllButton();
            checkEmptyState();
            updateAllHeartIcons();
            
            // 4. Оновлюємо кнопку в модальному вікні
            const modalFavoriteBtnImg = document.getElementById('modalFavoriteBtnImg');
            const modalFavoriteBtnText = document.getElementById('modalFavoriteBtnText');
            
            if (modalFavoriteBtnImg && modalFavoriteBtnText) {
              modalFavoriteBtnImg.src = 'img/favorite.svg';
              modalFavoriteBtnText.textContent = 'Legg til favoritter';
              console.log('Оновлено зображення та текст кнопки в модальному вікні');
            } else {
              modalFavoriteBtn.innerHTML = '<img src="img/favorite.svg" alt="Add to favorites">Legg til favoritter';
              console.log('Альтернативний спосіб оновлення кнопки');
            }
            modalFavoriteBtn.classList.remove('active');
            
            console.log('Операція завершена, новий стан in-favorites:', mainCard.classList.contains('in-favorites'));
          } else {
            // ДОДАВАННЯ В УЛЮБЛЕНІ
            console.log('Додаємо товар в улюблені');
            
            // 1. Додаємо клас до основної картки
            mainCard.classList.add('in-favorites');
            
            // 2. Змінюємо іконку на картці товару
            const cardHeartIcon = mainCard.querySelector('.favorite-btn img');
            if (cardHeartIcon) {
              cardHeartIcon.src = 'img/fill-heart.svg';
              console.log('Змінено іконку на картці на заповнене серце');
            }
            
            // 3. Додаємо картку в список улюблених, якщо її там ще немає
            const favoriteCard = document.querySelector(`.favorites-list .product-card[data-product-id="${currentProductId}"]`);
            if (!favoriteCard) {
              console.log('Додаємо картку в список улюблених');
              try {
                // Перевіряємо наявність контейнера для улюблених
                const favoritesList = document.querySelector('.favorites-list');
                if (!favoritesList) {
                  console.error('Не знайдено контейнер .favorites-list для додавання улюблених товарів');
                  return;
                }
                
                // Викликаємо функцію addToFavorites
                addToFavorites(mainCard);
                console.log('Картку успішно додано в улюблене');
              } catch (error) {
                console.error('Помилка при додаванні в улюблене:', error);
              }
            } else {
              console.log('Картка вже існує в списку улюблених, не додаємо дублікат');
            }
            
            // 4. Оновлюємо кнопку в модальному вікні
            const modalFavoriteBtnImg = document.getElementById('modalFavoriteBtnImg');
            const modalFavoriteBtnText = document.getElementById('modalFavoriteBtnText');
            
            if (modalFavoriteBtnImg && modalFavoriteBtnText) {
              modalFavoriteBtnImg.src = 'img/fill-heart.svg';
              modalFavoriteBtnText.textContent = 'Fjern fra favoritter';
              console.log('Оновлено зображення та текст кнопки в модальному вікні');
            } else {
              modalFavoriteBtn.innerHTML = '<img src="img/fill-heart.svg" alt="Remove from favorites">Fjern fra favoritter';
              console.log('Альтернативний спосіб оновлення кнопки');
            }
            modalFavoriteBtn.classList.add('active');
            
            // Оновлюємо інтерфейс 
            updateSelectAllButton();
            checkEmptyState();
            updateAllHeartIcons();
            
            console.log('Операція завершена, новий стан in-favorites:', mainCard.classList.contains('in-favorites'));
          }
          
          // Оновлюємо інтерфейс 
          updateSelectAllButton();
          checkEmptyState();
          updateAllHeartIcons();
        } else {
          console.error('Не встановлено currentProductId');
        }
      });
    }

    if (modalCompareBtn) {
      modalCompareBtn.addEventListener('click', function() {
        if (currentProductId) {
          const mainCard = document.querySelector(`.product-card[data-product-id="${currentProductId}"]`);
          if (mainCard) {
            const scalesBtn = mainCard.querySelector('.scales-btn');
            if (scalesBtn) {
              // Імітуємо клік по кнопці "порівняти" на картці товару
              scalesBtn.click();
              
              // Оновлюємо стан кнопки в модальному вікні
              const isInCompare = mainCard.classList.contains('in-compare');
              modalCompareBtn.innerHTML = isInCompare ? 
                '<img src="img/scales-active.svg" alt="Remove from comparison">Fjern fra sammenligning' : 
                '<img src="img/scales.svg" alt="Compare">Legg til sammenligning';
              
              // Оновлюємо клас активності
              modalCompareBtn.classList.toggle('active', isInCompare);
            }
          }
        }
      });
    }

    // Оновлена функція відкриття модального вікна
    function openProductModal(productId) {
      // Зберігаємо поточний ID товару
      currentProductId = productId;
      
      // Знайти відповідну картку товару
      const productCard = document.querySelector(`.product-card[data-product-id="${productId}"]`);
      if (!productCard) return;

      // Отримуємо дані товару
      const productName = productCard.querySelector('h3').textContent;
      // Беремо основне зображення товару (не іконки)
      const productImages = productCard.querySelectorAll('img');
      let productImage = '';
      
      // Знаходимо основне зображення (не іконки кнопок)
      for(let img of productImages) {
        // Берем зображення, яке не знаходиться в кнопках
        if (!img.closest('.product-actions')) {
          productImage = img.src;
          break;
        }
      }
      
      const productPrice = productCard.querySelector('.price').textContent;
      const productRating = productCard.querySelector('.rating').getAttribute('data-rating');
      const ratingCount = productCard.querySelector('.count').textContent;

      // Заповнюємо модальне вікно
      document.getElementById('productModalImage').src = productImage;
      document.getElementById('productModalName').textContent = productName;
      document.getElementById('productModalPrice').textContent = productPrice;
      
      // Встановлюємо рейтинг
      const modalRating = document.getElementById('productModalRating');
      modalRating.setAttribute('data-rating', productRating);
      document.getElementById('productModalRatingCount').textContent = ratingCount;
      
      // Перевіряємо чи товар в улюблених/порівнянні
      const isInFavorites = productCard.classList.contains('in-favorites');
      const isInCompare = productCard.classList.contains('in-compare');
      
      // Оновлюємо текст кнопок
      if (modalFavoriteBtn) {
        const modalFavoriteBtnImg = document.getElementById('modalFavoriteBtnImg');
        const modalFavoriteBtnText = document.getElementById('modalFavoriteBtnText');
        
        if (modalFavoriteBtnImg && modalFavoriteBtnText) {
          if (isInFavorites) {
            modalFavoriteBtnImg.src = 'img/fill-heart.svg';
            modalFavoriteBtnText.textContent = 'Fjern fra favoritter';
          } else {
            modalFavoriteBtnImg.src = 'img/favorite.svg';
            modalFavoriteBtnText.textContent = 'Legg til favoritter';
          }
          // Оновлюємо клас активності
          modalFavoriteBtn.classList.toggle('active', isInFavorites);
        } else {
          // Запасний варіант, якщо елементи з ID не знайдені
          modalFavoriteBtn.innerHTML = isInFavorites ? 
            '<img src="img/fill-heart.svg" alt="Remove from favorites">Fjern fra favoritter' : 
            '<img src="img/favorite.svg" alt="Add to favorites">Legg til favoritter';
          // Оновлюємо клас активності
          modalFavoriteBtn.classList.toggle('active', isInFavorites);
        }
      }
      
      if (modalCompareBtn) {
        modalCompareBtn.innerHTML = isInCompare ? 
          '<img src="img/scales-active.svg" alt="Remove from comparison">Fjern fra sammenligning' : 
          '<img src="img/scales.svg" alt="Compare">Legg til sammenligning';
        
        // Оновлюємо клас активності
        modalCompareBtn.classList.toggle('active', isInCompare);
      }
      
      // Скидаємо кількість до 1
      if (quantityInput) {
        quantityInput.value = 1;
      }
      
      // Відображаємо модальне вікно з анімацією
      modalOverlay.style.display = 'block';
      productModal.style.display = 'block';
      
      // Анімація появи вікна
      setTimeout(() => {
        productModal.classList.add('active');
      }, 10);
    }

    // Закриття модального вікна товару
    function closeProductModal() {
      // Анімація закриття
      productModal.classList.remove('active');
      
      // Після завершення анімації приховуємо модальне вікно
      setTimeout(() => {
        productModal.style.display = 'none';
        modalOverlay.style.display = 'none';
      }, 300);
    }

    // Додаємо обробник для закриття вікна при кліку на кнопку "X"
    if (closeProductModalBtn) {
      closeProductModalBtn.addEventListener('click', closeProductModal);
    }

    // Закриття при кліку поза модальним вікном
    if (modalOverlay) {
      modalOverlay.addEventListener('click', function(event) {
        if (event.target === modalOverlay) {
          closeProductModal();
        }
      });
    }

    // Add event listener for the product detail button in modal
    const productDetailBtn = document.getElementById('productDetailBtn');
    if (productDetailBtn) {
      productDetailBtn.addEventListener('click', function() {
        // Get current product ID and navigate to product detail page
        if (currentProductId) {
          window.location.href = `product/product.html?id=${currentProductId}`;
        }
      });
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
    const closeFavoritesModalBtn = document.querySelector('#favoritesModal .close-modal');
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
        updateAllHeartIcons(); // Додаємо виклик функції для оновлення всіх іконок сердечок
    }
    
    function updateSelectAllButton() {
        const selectAllBtn = document.querySelector('.select-all-btn');
        if (!selectAllBtn) return;

        // Отримуємо всі кнопки вибору в списку улюблених
        const selectBtns = favoritesList.querySelectorAll('.select-btn');
        
        // Отримуємо всі вибрані кнопки (ті, що мають dataset.selected="true")
        const selectedBtns = Array.from(selectBtns).filter(btn => btn.dataset.selected === 'true');
        
        // Отримуємо зображення кнопки Marker alle
        const selectAllImg = selectAllBtn.querySelector('img');
        
        // Встановлюємо правильний стан кнопки:
        // - Якщо в списку є елементи і всі вони вибрані - показуємо Check square
        // - В іншому випадку показуємо Square
        if (selectBtns.length > 0 && selectBtns.length === selectedBtns.length) {
            selectAllImg.src = 'img/Check square.svg';
            selectAllBtn.dataset.selected = 'true';
        } else {
            selectAllImg.src = 'img/Square.svg';
            selectAllBtn.dataset.selected = 'false';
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
    
    // Перевизначаємо функцію addToFavorites для кращої роботи
    window.addToFavorites = function(card) {
        console.log('Виклик функції addToFavorites для картки:', card.dataset.productId);
        
        // Перевіряємо наявність контейнера улюблених
        const favoritesList = document.querySelector('.favorites-list');
        if (!favoritesList) {
            console.error('Не знайдено контейнер для улюблених товарів (.favorites-list)');
            return;
        }
        
        const productId = card.dataset.productId;
        if (!productId) {
            console.error('Картка не має атрибуту data-product-id');
            return;
        }
        
        console.log('Додавання товару з ID:', productId);
        
        const existingCard = favoritesList.querySelector(`.product-card[data-product-id="${productId}"]`);
        if (existingCard) {
            console.log('Товар вже є в улюблених, не додаємо дублікат');
            return;
        }

        console.log('Додаємо в улюблене картку з ID:', productId);
        
        // Перевіряємо, чи є зображення та інші необхідні елементи
        if (!card.querySelector('img') || !card.querySelector('.product-info')) {
            console.error('Картка товару не містить необхідних елементів (img або .product-info)');
            return;
        }
        
        // Клонуємо картку
        console.log('Клонуємо картку товару');
        const clone = card.cloneNode(true);
        console.log('Картку успішно клоновано');
        
        try {
            // Create image container
            const productImage = clone.querySelector('img:not([src*="favorite"]):not([src*="scales"])');
            if (productImage) {
                console.log('Знайдено зображення товару:', productImage.src);
                const imageContainer = document.createElement('div');
                imageContainer.className = 'product-image-container';
                
                // Move image to container
                imageContainer.appendChild(productImage.cloneNode(true));
                productImage.replaceWith(imageContainer);
                console.log('Створено контейнер для зображення');
            } else {
                console.warn('Не знайдено підходяще зображення товару для клонування');
            }
            
            // Add product description if not exists
            if (!clone.querySelector('.product-description') && clone.querySelector('.product-info') && clone.querySelector('.price')) {
                const description = document.createElement('div');
                description.className = 'product-description';
                description.textContent = 'Short description';
                clone.querySelector('.product-info').insertBefore(description, clone.querySelector('.price'));
                console.log('Додано опис товару');
            }
            
            // Видаляємо стару структуру з кнопками дій
            const oldActions = clone.querySelector('.product-actions');
            if (oldActions) {
                oldActions.remove();
                console.log('Видалено старі кнопки дій');
            }
            
            // Створюємо новий контейнер для кнопки видалення (урни) у верхньому лівому куті
            const deleteContainer = document.createElement('div');
            deleteContainer.className = 'delete-container';
            clone.appendChild(deleteContainer);
            
            // Додаємо кнопку видалення (урну) в ліву верхню частину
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
                updateAllHeartIcons();
            });
            deleteContainer.appendChild(deleteBtn);
            console.log('Додано кнопку видалення');
            
            // Створюємо контейнер для кнопки вибору квадрата
            const selectContainer = document.createElement('div');
            selectContainer.className = 'select-container';
            clone.appendChild(selectContainer);
            
            // Додаємо кнопку вибору (квадрат) в праву верхню частину
            const selectBtn = document.createElement('button');
            selectBtn.className = 'select-btn';
            selectBtn.dataset.selected = 'false'; // Додаємо атрибут стану вибору
            selectBtn.innerHTML = '<img src="img/Square.svg" alt="Select">';
            selectBtn.addEventListener('click', function(e) {
                e.stopPropagation();
                
                // Перевіряємо поточний стан вибору
                const isSelected = this.dataset.selected === 'true';
                
                // Оновлюємо атрибут стану вибору
                this.dataset.selected = isSelected ? 'false' : 'true';
                
                // Змінюємо іконку на протилежну
                const img = this.querySelector('img');
                img.src = isSelected ? 'img/Square.svg' : 'img/Check square.svg';
                
                // Оновлюємо стан кнопки "Marker alle"
                updateSelectAllButton();
            });
            selectContainer.appendChild(selectBtn);
            console.log('Додано кнопку вибору');

            // Додаємо кнопку "додати в корзину" в нижній правий кут
            const purchaseBtn = document.createElement('button');
            purchaseBtn.className = 'purchase-btn';
            purchaseBtn.innerHTML = '<img src="img/shopping-trolley-grean.svg" alt="Buy">';
            clone.appendChild(purchaseBtn);
            console.log('Додано кнопку покупки');

            // Додаємо клон в список улюблених
            favoritesList.appendChild(clone);
            console.log('Додано клон картки до списку улюблених');
            
            // Перевіряємо успішність операції
            const addedCard = favoritesList.querySelector(`.product-card[data-product-id="${productId}"]`);
            if (addedCard) {
                console.log('Підтверджено: картка успішно додана до списку улюблених');
            } else {
                console.error('Не вдалося знайти картку в списку улюблених після додавання');
            }
            
            updateSelectAllButton();
            checkEmptyState();
            return true;
        } catch (error) {
            console.error('Помилка при додаванні картки в улюблене:', error);
            return false;
        }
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
    function closeFavoritesModal() {
        favoritesModal.style.display = 'none';
        modalOverlay.style.display = 'none';
        document.body.style.overflow = '';
    }
    
    if (closeFavoritesModalBtn) {
        closeFavoritesModalBtn.addEventListener('click', closeFavoritesModal);
    }
    
    if (modalOverlay) {
        modalOverlay.addEventListener('click', function(e) {
            // Перевіряємо, яке вікно зараз відкрите
            if (favoritesModal.style.display === 'block') {
                closeFavoritesModal();
            } else if (document.getElementById('productModal').style.display === 'block') {
                closeProductModal();
            }
        });
    }
    
    // Select all button functionality
    const selectAllBtn = document.querySelector('.select-all-btn');
    if (selectAllBtn) {
        // Ініціалізуємо атрибут вибору
        selectAllBtn.dataset.selected = 'false';
        
        selectAllBtn.addEventListener('click', function() {
            // Отримуємо всі кнопки вибору в списку улюблених
            const selectBtns = favoritesList.querySelectorAll('.select-btn');
            if (selectBtns.length === 0) return; // Якщо немає кнопок, нічого не робимо
            
            // Перевіряємо поточний стан кнопки "Вибрати всі"
            const isAllSelected = this.dataset.selected === 'true';
            
            // Інвертуємо стан
            const newState = !isAllSelected;
            this.dataset.selected = newState ? 'true' : 'false';
            
            // Застосовуємо стан до всіх кнопок
            selectBtns.forEach(btn => {
                btn.dataset.selected = newState ? 'true' : 'false';
                const img = btn.querySelector('img');
                if (img) {
                    img.src = newState ? 'img/Check square.svg' : 'img/Square.svg';
                }
            });
            
            // Оновлюємо іконку кнопки "Marker alle"
            const selectAllImg = this.querySelector('img');
            selectAllImg.src = newState ? 'img/Check square.svg' : 'img/Square.svg';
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
                
                // Сохраняем в localStorage
                try {
                    // Сохраняем для совместимости с личным кабинетом
                    const currentUser = getCurrentUser ? getCurrentUser() : { id: 'guest' };
                    const userId = currentUser ? currentUser.id || currentUser.email || 'guest' : 'guest';
                    
                    // Формат для личного кабинета
                    let cabinetFavorites = JSON.parse(localStorage.getItem(`favorites_${userId}`) || '[]');
                    if (!cabinetFavorites.includes(productId)) {
                        cabinetFavorites.push(productId);
                        localStorage.setItem(`favorites_${userId}`, JSON.stringify(cabinetFavorites));
                    }
                    
                    // Формат для основного сайта
                    let mainSiteFavorites = JSON.parse(localStorage.getItem('neas_favorites') || '[]');
                    if (!mainSiteFavorites.includes(productId)) {
                        mainSiteFavorites.push(productId);
                        localStorage.setItem('neas_favorites', JSON.stringify(mainSiteFavorites));
                        console.log('Сохранено в localStorage:', mainSiteFavorites);
                    }
                    
                    // Дополнительно сохраняем данные о продукте для личного кабинета
                    try {
                        // Получаем имя, изображение и цену продукта
                        const productName = card.querySelector('h3') ? card.querySelector('h3').textContent : 'Produkt';
                        
                        // Найти первое изображение, которое не является иконкой
                        let productImage = 'img/placeholder.jpg';
                        const allImages = card.querySelectorAll('img');
                        
                        for (const img of allImages) {
                            const imgSrc = img.src || '';
                            // Проверяем, что это не иконка кнопки
                            if (!img.closest('.product-actions') && 
                                !imgSrc.includes('heart') && 
                                !imgSrc.includes('favorite') && 
                                !imgSrc.includes('scales')) {
                                productImage = imgSrc;
                                break;
                            }
                        }
                        
                        // Получаем цену
                        const priceElement = card.querySelector('.price');
                        const productPrice = priceElement ? priceElement.textContent.replace(/[^0-9,.]/g, '') : '0';
                        
                        // Собираем данные о продукте
                        const productData = {
                            id: productId,
                            name: productName,
                            image: productImage,
                            price: productPrice
                        };
                        
                        // Получаем текущие данные о продуктах
                        let favoritesData = JSON.parse(localStorage.getItem('neas_favorites_data') || '[]');
                        
                        // Проверяем, есть ли уже продукт в списке
                        const existingProductIndex = favoritesData.findIndex(p => p.id === productId);
                        
                        if (existingProductIndex >= 0) {
                            // Обновляем существующий продукт
                            favoritesData[existingProductIndex] = productData;
                        } else {
                            // Добавляем новый продукт
                            favoritesData.push(productData);
                        }
                        
                        // Сохраняем обновленные данные
                        localStorage.setItem('neas_favorites_data', JSON.stringify(favoritesData));
                        console.log('Сохранены данные о продукте:', productData);
                    } catch (dataError) {
                        console.error('Ошибка при сохранении данных о продукте:', dataError);
                    }
                } catch (error) {
                    console.error('Ошибка сохранения в localStorage:', error);
                }
                
                addToFavorites(card);
            } else {
                // Видаляємо з улюбленого
                console.log('Видаляємо клас in-favorites');
                card.classList.remove('in-favorites');
                
                // Встановлюємо правильне зображення
                heartIcon.src = 'img/favorite.svg';
                console.log('Змінено src іконки серця на favorite.svg');
                
                // Удаляем из localStorage
                try {
                    // Для совместимости с личным кабинетом
                    const currentUser = getCurrentUser ? getCurrentUser() : { id: 'guest' };
                    const userId = currentUser ? currentUser.id || currentUser.email || 'guest' : 'guest';
                    
                    // Формат для личного кабинета
                    let cabinetFavorites = JSON.parse(localStorage.getItem(`favorites_${userId}`) || '[]');
                    cabinetFavorites = cabinetFavorites.filter(id => id !== productId);
                    localStorage.setItem(`favorites_${userId}`, JSON.stringify(cabinetFavorites));
                    
                    // Формат для основного сайта
                    let mainSiteFavorites = JSON.parse(localStorage.getItem('neas_favorites') || '[]');
                    mainSiteFavorites = mainSiteFavorites.filter(id => id !== productId);
                    localStorage.setItem('neas_favorites', JSON.stringify(mainSiteFavorites));
                    console.log('Удалено из localStorage:', productId);
                    
                    // Обновляем данные о продуктах если нужно
                    try {
                        let favoritesData = JSON.parse(localStorage.getItem('neas_favorites_data') || '[]');
                        favoritesData = favoritesData.filter(p => p.id !== productId);
                        localStorage.setItem('neas_favorites_data', JSON.stringify(favoritesData));
                        console.log('Удалены данные о продукте из neas_favorites_data');
                    } catch (dataError) {
                        console.error('Ошибка при удалении данных о продукте:', dataError);
                    }
                } catch (error) {
                    console.error('Ошибка удаления из localStorage:', error);
                }
                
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
            updateAllHeartIcons(); // Додаємо виклик функції для оновлення всіх іконок сердечок
        });
    }

    // Ініціалізувати стан при завантаженні
    checkEmptyState();
    
    // Переконуємося, що всі картки в головному списку мають правильні іконки
    function updateAllHeartIcons() {
        try {
            // Получаем список избранных товаров из localStorage
            const favorites = JSON.parse(localStorage.getItem('neas_favorites') || '[]');
            console.log('Обновляем все иконки сердечек, избранных товаров:', favorites.length);
            
            // Получаем все карточки товаров на странице
            const productCards = document.querySelectorAll('.product-card');
            
            // Для каждой карточки проверяем, есть ли она в избранном
            productCards.forEach(card => {
                const productId = card.dataset.productId;
                const heartIcon = card.querySelector('.favorite-btn img');
                
                if (!heartIcon) return;
                
                if (favorites.includes(productId)) {
                    // Товар в избранном - заполненное сердечко
                    card.classList.add('in-favorites');
                    heartIcon.src = 'img/fill-heart.svg';
                } else {
                    // Товар не в избранном - пустое сердечко
                    card.classList.remove('in-favorites');
                    heartIcon.src = 'img/favorite.svg';
                }
            });
        } catch (error) {
            console.error('Ошибка обновления иконок избранного:', error);
        }
    }
    
    // Обновляем иконки избранного при загрузке страницы
    document.addEventListener('DOMContentLoaded', function() {
        setTimeout(updateAllHeartIcons, 100); // Добавляем небольшую задержку для уверенности
    });
  });
  
  // Compare Functionality
  document.addEventListener('DOMContentLoaded', function() {
    // Get elements
    const compareLink = document.getElementById('compareLink');
    const compareModal = document.getElementById('compareModal');
    const modalOverlay = document.getElementById('modalOverlay');
    const closeCompareBtn = document.querySelector('#compareModal .close-modal');
    const favoritesList = document.querySelector('.favorites-list');
    
    // Initialize compare functionality if elements exist
    if (compareLink && compareModal) {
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
    }

    // Initialize modal close functionality
    if (closeCompareBtn && modalOverlay) {
        closeCompareBtn.addEventListener('click', closeCompareModal);
    }

    // Initialize favorites functionality
    if (favoritesList) {
        // Select all button functionality
        const selectAllBtn = document.querySelector('.select-all-btn');
        if (selectAllBtn) {
            selectAllBtn.addEventListener('click', function() {
                const selectBtns = favoritesList.querySelectorAll('.select-btn');
                if (selectBtns.length === 0) return;
                
                const selectedBtns = favoritesList.querySelectorAll('.select-btn img[src*="Check square.svg"]');
                const shouldSelect = selectedBtns.length !== selectBtns.length;
                
                selectBtns.forEach(btn => {
                    const img = btn.querySelector('img');
                    if (img) {
                        img.src = shouldSelect ? 'img/Check square.svg' : 'img/Square.svg';
                    }
                });
                
                const selectAllImg = this.querySelector('img');
                if (selectAllImg) {
                    selectAllImg.src = shouldSelect ? 'img/Check square.svg' : 'img/Square.svg';
                }
            });
        }
    }

    // Helper functions
    function closeCompareModal() {
        if (compareModal) {
            compareModal.classList.remove('active');
        }
        document.body.style.overflow = 'auto';
    }
  });
  
  // Initialize and synchronize favorites
  document.addEventListener('DOMContentLoaded', function() {
    // Функция getCurrentUser для получения текущего пользователя
    function getCurrentUser() {
        try {
            const currentUser = JSON.parse(localStorage.getItem('neas_current_user') || 'null');
            return currentUser || { id: 'guest' };
        } catch (error) {
            console.error('Ошибка при получении текущего пользователя:', error);
            return { id: 'guest' };
        }
    }
    window.getCurrentUser = getCurrentUser; // Делаем функцию доступной глобально
    
    // Load favorites from localStorage and sync them with UI
    try {
        // Get favorites from localStorage
        const mainSiteFavorites = JSON.parse(localStorage.getItem('neas_favorites') || '[]');
        
        if (mainSiteFavorites.length > 0) {
            console.log('Загружены избранные товары из localStorage:', mainSiteFavorites);
            
            // Update UI for each favorite product
            mainSiteFavorites.forEach(productId => {
                const productCard = document.querySelector(`.product-card[data-product-id="${productId}"]`);
                if (productCard) {
                    productCard.classList.add('in-favorites');
                    const heartIcon = productCard.querySelector('.favorite-btn img');
                    if (heartIcon) {
                        heartIcon.src = 'img/fill-heart.svg';
                    }
                }
            });
            
            // Получаем список избранного
            const favoritesList = document.querySelector('.favorites-list');
            if (favoritesList) {
                console.log('Найден список избранного, обновляем его');
                
                // Удаляем состояние 'empty-state', если есть
                const emptyState = favoritesList.querySelector('.empty-state');
                if (emptyState) {
                    emptyState.remove();
                }
                
                // Для каждого ID в избранном создаем карточку
                mainSiteFavorites.forEach(productId => {
                    // Проверяем, не добавлена ли уже карточка в список избранного
                    const existingCard = favoritesList.querySelector(`.product-card[data-product-id="${productId}"]`);
                    if (existingCard) {
                        console.log(`Карточка ${productId} уже в избранном`);
                        return;
                    }
                    
                    // Находим карточку в основном списке товаров
                    const productCard = document.querySelector(`.product-card[data-product-id="${productId}"]`);
                    if (productCard) {
                        // Используем функцию addToFavorites для добавления карточки
                        try {
                            // Проверяем наличие функции addToFavorites
                            if (typeof window.addToFavorites === 'function') {
                                window.addToFavorites(productCard);
                                console.log(`Товар ${productId} добавлен в избранное`);
                            } else if (typeof addToFavorites === 'function') {
                                addToFavorites(productCard);
                                console.log(`Товар ${productId} добавлен в избранное`);
                            } else {
                                console.warn('Функция addToFavorites не определена');
                            }
                        } catch (error) {
                            console.error(`Ошибка добавления товара ${productId} в избранное:`, error);
                        }
                    } else {
                        console.warn(`Не найдена карточка товара ${productId} на странице`);
                    }
                });
                
                // Обновляем интерфейс
                if (typeof updateSelectAllButton === 'function') updateSelectAllButton();
                if (typeof checkEmptyState === 'function') checkEmptyState();
                if (typeof updateAllHeartIcons === 'function') updateAllHeartIcons();
            }
        }
    } catch (error) {
        console.error('Error initializing favorites:', error);
    }
    
    // Подключаем обработчик для кнопки favoriteBtn для гарантии инициализации модального окна
    const favoriteBtn = document.querySelector('.nav-item a img[src*="favorite.svg"]')?.closest('a');
    const favoritesModal = document.getElementById('favoritesModal');
    const modalOverlay = document.getElementById('modalOverlay');
    
    if (favoriteBtn && favoritesModal && modalOverlay) {
        console.log('Инициализируем обработчик кнопки избранного');
        
        // Добавляем обработчик для кнопки избранного, но только если он еще не добавлен
        if (!favoriteBtn._hasClickHandler) {
            favoriteBtn.addEventListener('click', function(e) {
                console.log('Нажата кнопка избранного');
                e.preventDefault();
                favoritesModal.style.display = 'block';
                modalOverlay.style.display = 'block';
                document.body.style.overflow = 'hidden';
                
                // Обновляем интерфейс избранного при каждом открытии
                if (typeof updateAllHeartIcons === 'function') updateAllHeartIcons();
                if (typeof updateSelectAllButton === 'function') updateSelectAllButton();
            });
            
            // Отмечаем, что обработчик добавлен
            favoriteBtn._hasClickHandler = true;
            console.log('Добавлен обработчик для кнопки избранного');
        }
    }
  });