// Константи
const MAX_COMPARE_ITEMS = 3;
const STORAGE_KEY = 'compareItems';
const LEGACY_STORAGE_KEY = 'compareProducts'; // Старий ключ з pc-datautstyr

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
        
        // Зберігаємо посилання на this для використання в обробниках подій
        const self = this;
        
        // Делегування подій для scales-btn та compare-button
        document.addEventListener('click', function(e) {
            // Перевіряємо, чи клік на кнопці або на зображенні всередині кнопки
            const button = e.target.closest('.scales-btn, .compare-button');
            if (!button) return;
            
            e.preventDefault();
            e.stopPropagation();
            
            console.log('Compare button clicked:', button);
            
            // Знаходимо product-card різними способами
            let productCard = button.closest('.product-card, .mobiler-product-card, .modern-card');
            console.log('Product card found:', productCard);
            if (!productCard) {
                // Спробуємо знайти через data-product-id на кнопці
                const productId = button.dataset.productId || button.closest('[data-product-id]')?.dataset.productId;
                if (productId) {
                    productCard = document.querySelector(`.product-card[data-product-id="${productId}"], .product-card[data-id="${productId}"], .mobiler-product-card[data-product-id="${productId}"]`);
                }
            }
            
            if (!productCard) {
                // Якщо не знайшли картку, спробуємо отримати ID з кнопки
                const productId = button.dataset.productId || button.closest('[data-product-id]')?.dataset.productId;
                if (productId) {
                    // Знаходимо продукт з різних типів карток
                    const card = button.closest('.product-card, .mobiler-product-card, .modern-card');
                    const productName = card?.querySelector('h3, .product-title, .product-name, .product-title')?.textContent || 'Product';
                    const productPrice = card?.querySelector('.price, .product-price')?.textContent || '';
                    const productImage = card?.querySelector('img')?.src || '';
                    
                    const product = {
                        id: productId,
                        name: productName,
                        price: productPrice,
                        image: productImage
                    };
                    
                    const isInCompare = self.items.some(item => item.id === productId);
                    if (isInCompare) {
                        self.removeItem(productId);
                    } else {
                        self.addItem(product);
                    }
                    return;
                }
                return;
            }
            
            const productId = productCard.dataset.productId || productCard.dataset.id;
            console.log('Product ID:', productId, 'from card:', productCard);
            if (!productId) {
                console.warn('Product ID not found on card:', productCard);
                return;
            }
            
            const isInCompare = self.items.some(item => item.id === productId);
            console.log('Is in compare:', isInCompare, 'Items:', self.items);
            
            // Знаходимо зображення товару (не іконки)
            let productImage = '';
            const allImages = productCard.querySelectorAll('img');
            for (const img of allImages) {
                // Пропускаємо іконки
                if (img.src.includes('scales') || img.src.includes('favorite') || img.src.includes('X.svg') || img.src.includes('Trash')) {
                    continue;
                }
                productImage = img.src;
                break;
            }
            
            const product = {
                id: productId,
                name: productCard.querySelector('h3, .product-title, .product-name')?.textContent || 'Product',
                price: productCard.querySelector('.price, .product-price')?.textContent || '',
                image: productImage
            };
            
            if (isInCompare) {
                console.log('Removing item:', productId);
                self.removeItem(productId);
            } else {
                console.log('Adding item:', product);
                self.addItem(product);
            }
        });
        
        // Initialize if elements exist
        console.log('CompareManager initialization:', {
            compareLink: !!this.compareLink,
            modal: !!this.modal,
            counter: !!this.counter,
            productsContainer: !!this.productsContainer
        });
        
        if (this.compareLink && this.modal && this.counter && this.productsContainer) {
            this.init();
        } else {
            // Делегування подій працює навіть без ініціалізації модального вікна
            // Просто завантажуємо дані з localStorage
            this.loadFromStorage();
            console.log('Compare modal elements missing, but click handlers will work');
        }
    }

    init() {
        // Load saved items from localStorage
        this.loadFromStorage();
        // Setup event listeners
        this.setupEventListeners();
        // Initial render
        this.render();
        // Додаю обробники на кнопки scales-btn
        this.setupCompareButtons();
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
        // Спочатку перевіряємо новий ключ
        let items = localStorage.getItem(STORAGE_KEY);
        
        // Якщо немає, перевіряємо старий ключ і мігруємо дані
        if (!items) {
            const legacyItems = localStorage.getItem(LEGACY_STORAGE_KEY);
            if (legacyItems) {
                try {
                    const legacyIds = JSON.parse(legacyItems);
                    // Конвертуємо масив ID в масив об'єктів
                    this.items = legacyIds.map(id => ({ id: id }));
                    this.saveItems(); // Зберігаємо в новому форматі
                    localStorage.removeItem(LEGACY_STORAGE_KEY); // Видаляємо старий ключ
                    console.log('Migrated compare data from legacy format');
                } catch (e) {
                    console.error('Error migrating compare data:', e);
                }
            }
        } else {
            try {
                this.items = JSON.parse(items);
            } catch (e) {
                console.error('Error parsing compare items:', e);
                this.items = [];
            }
        }
        
        this.updateCompareCounter();
        this.updateCompareButtons();
        this.renderCompareCards();
    }

    // Збереження товарів в localStorage
    saveItems() {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(this.items));
    }

    // Додавання товару до порівняння
    addItem(product) {
        // Витягуємо справжню картинку з картки товару
        if (product && product.id) {
            const productCard = document.querySelector(`.product-card[data-product-id="${product.id}"]`);
            if (productCard) {
                const imgs = productCard.querySelectorAll('img');
                // Вибираємо найбільшу картинку (ймовірно, це товар)
                let bestImg = null;
                let maxSize = 0;
                imgs.forEach(img => {
                    // Відфільтрувати іконки
                    if (
                        img.src.includes('scales') ||
                        img.src.includes('favorite') ||
                        img.src.includes('Trash') ||
                        img.src.includes('shopping')
                    ) return;
                    // Вибрати найбільшу
                    const size = img.naturalWidth * img.naturalHeight;
                    if (size > maxSize) {
                        maxSize = size;
                        bestImg = img;
                    }
                });
                if (bestImg) {
                    product.image = bestImg.src;
                }
            }
        }

        // Перевірка на максимальну кількість товарів
        if (this.items.length >= MAX_COMPARE_ITEMS) {
            this.showNotification(MESSAGES.maxItems);
            return false;
        }

        // Перевірка на дублікати
        if (this.items.some(item => item.id === product.id)) {
            console.log('Item already in compare:', product.id);
            return false;
        }

        console.log('Adding item to compare array:', product);
        this.items.push(product);
        console.log('Items after push:', this.items);
        this.saveItems();
        console.log('Items saved to localStorage');
        this.updateCompareCounter();
        console.log('Counter updated');
        this.updateCompareButtons();
        console.log('Buttons updated');
        this.showNotification(MESSAGES.added);
        console.log('Notification shown');
        this.renderCompareCards();
        console.log('Cards rendered');
        return true;
    }

    // Видалення товару з порівняння
    removeItem(productId) {
        this.items = this.items.filter(item => item.id !== productId);
        this.saveItems();
        this.updateCompareCounter();
        this.updateCompareButtons();
        this.showNotification(MESSAGES.removed);
        this.renderCompareCards();
    }

    // Очищення списку порівняння
    clearItems() {
        this.items = [];
        this.saveItems();
        this.updateCompareCounter();
        this.updateCompareButtons();
        this.showNotification(MESSAGES.cleared);
        this.hideCompareModal();
        this.renderCompareCards();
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
            // Підтримка як 'block', так і 'flex' для різних сторінок
            if (this.items.length > 0) {
                // Перевіряємо, чи елемент має flex в CSS
                const computedStyle = window.getComputedStyle(counter);
                counter.style.display = computedStyle.display === 'flex' ? 'flex' : 'block';
            } else {
                counter.style.display = 'none';
            }
        }
    }

    // Налаштування кнопок порівняння
    setupCompareButtons() {
        const buttons = document.querySelectorAll('.scales-btn, .compare-button');
        buttons.forEach(button => {
            let productCard = button.closest('.product-card');
            let productId = productCard?.dataset.productId || productCard?.dataset.id || button.dataset.productId;
            
            if (!productId) return;
            
            // Перевіряємо, чи товар вже в списку порівняння
            const isInCompare = this.items.some(item => item.id === productId);
            if (isInCompare) {
                button.classList.add('active');
            } else {
                button.classList.remove('active');
            }

            button.disabled = !isInCompare && this.items.length >= MAX_COMPARE_ITEMS;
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
        this.renderCompareCards();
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

    renderCompareCards() {
        if (!this.productsContainer) {
            console.log('productsContainer not found, skipping render');
            return;
        }
        console.log('Rendering compare cards, items count:', this.items.length);
        this.productsContainer.innerHTML = '';

        // Список характеристик для порівняння
        const characteristics = [
            { name: 'Nettomål uten emballasje (D x B x H)', key: 'size' },
            { name: 'Bruttomål med emballasje (D x B x H)', key: 'packageSize' },
            { name: 'Nettovekt', key: 'netWeight' },
            { name: 'Bruttovekt', key: 'grossWeight' },
            { name: 'Materiale', key: 'material' },
            { name: 'Primærfarge', key: 'primaryColor' },
            { name: 'Sekundærfarger', key: 'secondaryColor' }
        ];

        // Створюємо таблицю
        const table = document.createElement('table');
        table.className = 'compare-table-universal';
        table.style.width = '100%';
        table.style.tableLayout = 'fixed';

        // Перший ряд — картки товарів
        const cardRow = document.createElement('tr');
        const emptyTd = document.createElement('td');
        emptyTd.style.width = '200px';
        cardRow.appendChild(emptyTd); // Пустий для заголовків
        this.items.forEach(item => {
            const td = document.createElement('td');
            td.style.minWidth = '280px';
            td.style.width = '300px';
            td.style.verticalAlign = 'top';
            td.style.padding = '0 18px 32px 18px';
            td.innerHTML = `
                <div class="compare-product-card" style="width:100%;box-sizing:border-box;">
                    <div class="compare-product-actions">
                        <button class="compare-favorite-btn" title="В обране">
                            <img src="img/favorite.svg" alt="Favorite">
                        </button>
                        <button class="trash-btn" title="Видалити">
                            <img src="img/Trash 2-light-grean.svg" alt="Delete">
                        </button>
                    </div>
                    <img class="compare-product-image" src="${item.image}" alt="${item.name}" style="max-width: 100%; max-height: 200px; display: block; margin: 0 auto 16px auto;">
                    <div class="compare-product-info">
                        <div class="compare-product-name" style="font-size:18px;font-weight:500;white-space:normal;word-break:break-word;text-align:center;">${item.name}</div>
                        <div class="compare-product-price" style="font-weight: bold; font-size: 20px; margin-top: 10px; text-align:center;">${item.price}</div>
                    </div>
                    <button class="cart-btn" title="Додати в кошик" style="width: 100%; margin-top: 14px;">
                        <img src="img/shopping-trolley-grean.svg" alt="Add to cart">
                    </button>
                </div>
            `;
            // Видалення товару з порівняння
            td.querySelector('.trash-btn').addEventListener('click', () => {
                this.removeItem(item.id);
            });
            cardRow.appendChild(td);
        });
        table.appendChild(cardRow);

        // Додаємо рядки характеристик
        characteristics.forEach(char => {
            const tr = document.createElement('tr');
            const th = document.createElement('th');
            th.textContent = char.name;
            th.style.textAlign = 'left';
            th.style.fontWeight = '500';
            tr.appendChild(th);
            this.items.forEach(item => {
                const td = document.createElement('td');
                td.textContent = item[char.key] || '-';
                td.style.textAlign = 'center';
                tr.appendChild(td);
            });
            table.appendChild(tr);
        });

        this.productsContainer.appendChild(table);
    }

    render() {
        // Порожній метод для уникнення помилки
    }
}

// Ініціалізація менеджера порівняння при завантаженні сторінки
document.addEventListener('DOMContentLoaded', () => {
    window.compareManager = new CompareManager();
}); 