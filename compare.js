// Константи
const MAX_COMPARE_ITEMS = 3;
const STORAGE_KEY = 'compareItems';

// Тексти повідомлень
const MESSAGES = {
    maxItems: 'Maksimalt antall produkter for sammenligning er nådd',
    added: 'Produkt lagt til i sammenligning',
    removed: 'Produkt fjernet fra sammenligning',
    cleared: 'Sammenligningsliste tømt',
    empty: 'Sammenligningslisten er tom'
};

// Клас для управління порівнянням товарів
class CompareManager {
    constructor() {
        // Initialize properties
        this.items = [];
        this.maxItems = 4;
        
        // Get DOM elements
        this.compareLink = document.getElementById('compareLink');
        this.modal = document.getElementById('compareModal');
        this.counter = document.querySelector('.compare-counter');
        this.productsContainer = document.querySelector('.compare-products');
        
        // Initialize if elements exist
        if (this.compareLink && this.modal && this.counter && this.productsContainer) {
            this.init();
        } else {
            console.log('Some required elements for compare functionality are missing');
        }
    }

    init() {
        // Load saved items from localStorage
        this.loadFromStorage();
        // Setup event listeners
        this.setupEventListeners();
        // Initial render
        this.render();
    }

    setupEventListeners() {
        if (!this.compareLink || !this.modal) return;

        // Open modal
        this.compareLink.addEventListener('click', (e) => {
            e.preventDefault();
            if (this.items.length > 0) {
                this.showCompareModal();
            } else {
                this.showNotification(MESSAGES.empty);
            }
        });

        // Clear list
        const clearBtn = this.modal.querySelector('.compare-clear');
        if (clearBtn) {
            clearBtn.addEventListener('click', () => this.clearItems());
        }

        // Share list
        const shareBtn = this.modal.querySelector('.compare-share');
        if (shareBtn) {
            shareBtn.addEventListener('click', () => this.shareList());
        }

        // Close modal on outside click
        this.modal.addEventListener('click', (e) => {
            if (e.target === this.modal) {
                this.hideCompareModal();
            }
        });

        // Close button
        const closeBtn = this.modal.querySelector('.close-modal');
        if (closeBtn) {
            closeBtn.addEventListener('click', () => this.hideCompareModal());
        }
    }

    // Налаштування кнопок порівняння в улюблених
    setupFavoritesButtons() {
        const favoritesList = document.querySelector('.favorites-list');
        if (favoritesList) {
            favoritesList.addEventListener('click', (e) => {
                const compareBtn = e.target.closest('.compare-from-favorites');
                if (compareBtn) {
                    e.preventDefault();
                    const productCard = compareBtn.closest('.favorite-item');
                    const product = {
                        id: productCard.dataset.productId,
                        name: productCard.querySelector('.product-name').textContent,
                        price: productCard.querySelector('.product-price').textContent,
                        image: productCard.querySelector('.product-image').src
                    };
                    this.addItem(product);
                }
            });
        }
    }

    // Завантаження товарів з localStorage
    loadFromStorage() {
        const items = localStorage.getItem(STORAGE_KEY);
        if (items) {
            this.items = JSON.parse(items);
            this.updateCompareCounter();
            this.updateCompareButtons();
        }
    }

    // Збереження товарів в localStorage
    saveItems() {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(this.items));
    }

    // Додавання товару до порівняння
    addItem(product) {
        if (this.items.length >= MAX_COMPARE_ITEMS) {
            this.showNotification(MESSAGES.maxItems);
            return false;
        }

        if (!this.items.find(item => item.id === product.id)) {
            this.items.push(product);
            this.saveItems();
            this.updateCompareCounter();
            this.updateCompareButtons();
            this.showNotification(MESSAGES.added);
            return true;
        }

        return false;
    }

    // Видалення товару з порівняння
    removeItem(productId) {
        this.items = this.items.filter(item => item.id !== productId);
        this.saveItems();
        this.updateCompareCounter();
        this.updateCompareButtons();
        this.showNotification(MESSAGES.removed);
    }

    // Очищення списку порівняння
    clearItems() {
        this.items = [];
        this.saveItems();
        this.updateCompareCounter();
        this.updateCompareButtons();
        this.showNotification(MESSAGES.cleared);
        this.hideCompareModal();
    }

    // Поділ списку порівняння
    shareList() {
        const shareUrl = window.location.href + '?compare=' + this.items.map(item => item.id).join(',');
        navigator.clipboard.writeText(shareUrl).then(() => {
            this.showNotification('Lenke kopiert til utklippstavlen');
        });
    }

    // Оновлення лічильника товарів
    updateCompareCounter() {
        const counter = document.querySelector('.compare-counter');
        if (counter) {
            counter.textContent = this.items.length;
            counter.style.display = this.items.length > 0 ? 'block' : 'none';
        }
    }

    // Налаштування кнопок порівняння
    setupCompareButtons() {
        const buttons = document.querySelectorAll('.scales-btn');
        buttons.forEach(button => {
            const productCard = button.closest('.product-card');
            const productId = productCard.dataset.productId;
            
            // Перевіряємо, чи товар вже в списку порівняння
            const isInCompare = this.items.some(item => item.id === productId);
            if (isInCompare) {
                button.classList.add('active');
            }

            button.addEventListener('click', (e) => {
                e.preventDefault();
                const product = {
                    id: productId,
                    name: productCard.querySelector('h3').textContent,
                    price: productCard.querySelector('.price').textContent,
                    image: productCard.querySelector('img').src
                };

                if (isInCompare) {
                    this.removeItem(productId);
                } else {
                    this.addItem(product);
                }
            });
        });
    }

    // Оновлення стану кнопок порівняння
    updateCompareButtons() {
        const buttons = document.querySelectorAll('.scales-btn');
        buttons.forEach(button => {
            const productId = button.closest('.product-card').dataset.productId;
            const isInCompare = this.items.some(item => item.id === productId);
            
            button.classList.toggle('active', isInCompare);
            button.disabled = !isInCompare && this.items.length >= MAX_COMPARE_ITEMS;
        });
    }

    // Показ модального вікна порівняння
    showCompareModal() {
        this.modal.classList.add('active');
        this.updateCompareTable();
    }

    // Приховування модального вікна порівняння
    hideCompareModal() {
        this.modal.classList.remove('active');
    }

    // Оновлення таблиці порівняння
    updateCompareTable() {
        const thead = this.modal.querySelector('.compare-table thead tr');
        const tbody = this.modal.querySelector('.compare-table tbody');
        
        // Очищення таблиці
        thead.innerHTML = '<th>Egenskap</th>';
        tbody.innerHTML = '';

        // Додавання заголовків товарів
        this.items.forEach(item => {
            const th = document.createElement('th');
            th.innerHTML = `
                <div class="compare-product">
                    <img src="${item.image}" alt="${item.name}">
                    <div class="compare-product-name">${item.name}</div>
                    <div class="compare-product-price">${item.price}</div>
                    <button class="remove-item" data-id="${item.id}">
                        <i class="fas fa-times"></i>
                    </button>
                </div>
            `;
            thead.appendChild(th);
        });

        // Додавання характеристик
        const characteristics = [
            { name: 'Pris', key: 'price' },
            { name: 'Merke', key: 'brand' },
            { name: 'Modell', key: 'model' },
            { name: 'Farge', key: 'color' },
            { name: 'Størrelse', key: 'size' },
            { name: 'Materiale', key: 'material' },
            { name: 'Garanti', key: 'warranty' }
        ];

        characteristics.forEach(char => {
            const tr = document.createElement('tr');
            const td = document.createElement('td');
            td.textContent = char.name;
            tr.appendChild(td);

            this.items.forEach(item => {
                const td = document.createElement('td');
                td.textContent = item[char.key] || 'Ikke spesifisert';
                tr.appendChild(td);
            });

            tbody.appendChild(tr);
        });

        // Додавання обробників для кнопок видалення
        const removeButtons = this.modal.querySelectorAll('.remove-item');
        removeButtons.forEach(button => {
            button.addEventListener('click', (e) => {
                const productId = e.currentTarget.dataset.id;
                this.removeItem(productId);
                this.updateCompareTable();
            });
        });
    }

    // Показ повідомлення
    showNotification(message) {
        const notification = document.createElement('div');
        notification.className = 'notification';
        notification.textContent = message;
        
        document.body.appendChild(notification);
        
        setTimeout(() => {
            notification.remove();
        }, 3000);
    }
}

// Ініціалізація менеджера порівняння при завантаженні сторінки
document.addEventListener('DOMContentLoaded', () => {
    window.compareManager = new CompareManager();
});

document.addEventListener('DOMContentLoaded', function() {
    const compareModal = document.getElementById('compareModal');
    const compareProducts = document.querySelector('.compare-products');
    const modalOverlay = document.getElementById('modalOverlay');
    const compareCounter = document.querySelector('.compare-counter');
    const MAX_COMPARE_ITEMS = 3;

    // Функція закриття модального вікна
    function closeModal() {
        compareModal.classList.remove('active');
        modalOverlay.style.display = 'none';
        document.body.style.overflow = 'auto';
    }

    // Функція для оновлення лічильника
    function updateCounter() {
        const count = compareProducts.children.length;
        compareCounter.textContent = count;
        compareCounter.style.display = count > 0 ? 'flex' : 'none';
    }

    // Функція перевірки чи можна додати товар
    function canAddProduct() {
        return compareProducts.children.length < MAX_COMPARE_ITEMS;
    }

    // Функція для оновлення стану всіх кнопок порівняння
    function updateAllButtonStates() {
        const allScalesButtons = document.querySelectorAll('.scales-btn');
        const compareIds = Array.from(compareProducts.children).map(card => card.dataset.productId);

        allScalesButtons.forEach(button => {
            const productCard = button.closest('.product-card');
            const productId = productCard.dataset.productId;
            
            // Якщо товар у порівнянні - кнопка активна
            if (compareIds.includes(productId)) {
                button.classList.add('active');
            } else {
                button.classList.remove('active');
            }

            // Якщо досягнуто ліміт - деактивуємо неактивні кнопки
            if (compareIds.length >= MAX_COMPARE_ITEMS && !compareIds.includes(productId)) {
                button.disabled = true;
                button.style.opacity = '0.5';
            } else {
                button.disabled = false;
                button.style.opacity = '1';
            }
        });
    }

    // Функція для видалення товару з порівняння
    function removeFromCompare(productId) {
        const cardToRemove = compareProducts.querySelector(`[data-product-id="${productId}"]`);
        if (cardToRemove) {
            cardToRemove.remove();
            updateCounter();
            updateAllButtonStates();

            if (compareProducts.children.length === 0) {
                closeModal();
            }
        }
    }

    // Функція для додавання товару до порівняння
    function addToCompare(productCard) {
        const productId = productCard.dataset.productId;
        
        if (!canAddProduct()) {
            alert('Maksimalt antall produkter for sammenligning er nådd (3)');
            return false;
        }

        const productImage = productCard.querySelector('.product-image img, img:not([src*="scales"]):not([src*="favorite"]):not([src*="Trash"]):not([src*="shopping"])').src;
        
        const productData = {
            id: productId,
            name: productCard.querySelector('h3').textContent,
            price: productCard.querySelector('.price').textContent,
            image: productImage,
            oldPrice: productCard.querySelector('.old-price')?.textContent
        };

        const card = document.createElement('div');
        card.className = 'compare-product-card';
        card.dataset.productId = productId;
        card.innerHTML = `
            <div class="product-image">
                <img src="${productData.image}" alt="${productData.name}">
            </div>
            <div class="product-info">
                <h3 class="product-name">${productData.name}</h3>
                <div class="product-price">
                    <span class="current-price">${productData.price}</span>
                    ${productData.oldPrice ? `<span class="old-price">${productData.oldPrice}</span>` : ''}
                </div>
            </div>
            <div class="product-actions">
                <button class="favorite-btn">
                    <img src="img/favorite.svg" alt="Add to favorites">
                </button>
                <button class="delete-btn">
                    <img src="img/Trash 2-light-grean.svg" alt="Delete">
                </button>
                <button class="cart-btn">
                    <img src="img/shopping-trolley-grean.svg" alt="Add to cart">
                </button>
            </div>
        `;

        // Додаємо обробник для кнопки видалення
        card.querySelector('.delete-btn').addEventListener('click', () => {
            removeFromCompare(productId);
        });

        compareProducts.appendChild(card);
        updateCounter();
        updateAllButtonStates();
        return true;
    }

    // Обробник для кнопок порівняння на основній сторінці
    document.addEventListener('click', function(e) {
        const scalesBtn = e.target.closest('.scales-btn');
        if (!scalesBtn) return;

        const productCard = scalesBtn.closest('.product-card');
        const productId = productCard.dataset.productId;
        const isInCompare = compareProducts.querySelector(`[data-product-id="${productId}"]`);

        if (isInCompare) {
            removeFromCompare(productId);
        } else {
            addToCompare(productCard);
        }
    });

    // Відкриття модального вікна
    document.getElementById('compareLink').addEventListener('click', function(e) {
        e.preventDefault();
        if (compareProducts.children.length > 0) {
            compareModal.classList.add('active');
            modalOverlay.style.display = 'block';
            document.body.style.overflow = 'hidden';
            updateAllButtonStates();
        } else {
            alert('Ingen produkter å sammenligne');
        }
    });

    // Закриття по кліку на кнопку закриття
    document.querySelector('.close-modal').addEventListener('click', closeModal);

    // Закриття по кліку на оверлей
    modalOverlay.addEventListener('click', function(e) {
        if (e.target === modalOverlay) {
            closeModal();
        }
    });

    // Очистити всі товари
    document.querySelector('.compare-clear').addEventListener('click', function() {
        compareProducts.innerHTML = '';
        updateCounter();
        updateAllButtonStates();
        closeModal();
    });

    // Ініціалізація стану кнопок при завантаженні
    updateAllButtonStates();
}); 