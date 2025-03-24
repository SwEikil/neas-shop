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
        
        // Handle category item hover for potential sub-menus
        const categoryItems = document.querySelectorAll('.category-item');
        categoryItems.forEach(item => {
            item.addEventListener('mouseenter', function() {
                // Placeholder for submenu functionality
                // Will be implemented if subcategories are needed
            });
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
  