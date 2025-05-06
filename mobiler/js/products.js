// products.js
// Скрипт для підвантаження та відображення товарів з API

// Змінна для категорії (можна змінювати для інших сторінок)
const CATEGORY = 'Mobil og smartklokker';
const API_URL = `http://localhost:3000/api/products?category=${encodeURIComponent(CATEGORY)}`;

document.addEventListener('DOMContentLoaded', function () {
    const grid = document.querySelector('.mobiler-products-grid');
    const outOfStockMsg = `
        <div class="no-products-message" style="grid-column: 1 / -1; text-align: center; font-size: 1.2rem; color: #888; padding: 40px 0;">
            Produktet er for øyeblikket utsolgt
        </div>
    `;

    fetch(API_URL)
        .then(response => response.json())
        .then(products => {
            grid.innerHTML = '';
            if (!products.length) {
                grid.innerHTML = outOfStockMsg;
                return;
            }
            products.forEach(product => {
                const card = document.createElement('div');
                card.className = 'mobiler-product-card';
                card.innerHTML = `
                    <img class="product-image" src="../${product.image}" alt="${product.name}">
                    <div class="product-info">
                        <h3>${product.name}</h3>
                        <p class="price">${product.price}</p>
                    </div>
                `;
                grid.appendChild(card);
            });
        })
        .catch(error => {
            grid.innerHTML = outOfStockMsg;
            console.error('Помилка завантаження товарів:', error);
        });
}); 