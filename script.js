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
  