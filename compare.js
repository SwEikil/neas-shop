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
        
        // Делегування подій для scales-btn
        document.addEventListener('click', (e) => {
            const button = e.target.closest('.scales-btn');
            if (!button) return;
            const productCard = button.closest('.product-card');
            if (!productCard) return;
            const productId = productCard.dataset.productId;
            const isInCompare = this.items.some(item => item.id === productId);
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
        const items = localStorage.getItem(STORAGE_KEY);
        if (items) {
            this.items = JSON.parse(items);
            this.updateCompareCounter();
            this.updateCompareButtons();
            this.renderCompareCards();
        }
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

        // Перевірка категорії товару
        if (product.category === expectedCategoryId) {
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
                this.renderCompareCards();
                return true;
            }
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
        if (!this.productsContainer) return;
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