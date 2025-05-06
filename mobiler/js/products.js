// products.js
// Скрипт для підвантаження та відображення товарів з API

const CATEGORY = 'Mobil og smartklokker';
const API_URL = `/api/products?category=${encodeURIComponent(CATEGORY)}`;

document.addEventListener('DOMContentLoaded', function() {
    const grid = document.querySelector('.mobiler-products-grid');
    const outOfStockMsg = `
        <div class="no-products-message" style="grid-column: 1 / -1; text-align: center; font-size: 1.2rem; color: #888; padding: 40px 0;">
            Produktet er for øyeblikket utsolgt
        </div>
    `;

    fetch(API_URL)
        .then(response => response.json())
        .then(products => {
            if (!products || products.length === 0) {
                grid.innerHTML = outOfStockMsg;
                return;
            }
            grid.innerHTML = products.map(product => `
                <div class="mobiler-product-card">
                    <img class="product-image" src="${product.image.startsWith('/') ? product.image : product.image}" alt="${product.name}">
                    <div class="product-info">
                        <div class="product-title">${product.name}</div>
                        <div class="product-price">${product.price} kr</div>
                        <div class="product-brand">${product.brand || ''}</div>
                        <div class="product-model">${product.model || ''}</div>
                        <div class="product-features">${product.features || ''}</div>
                    </div>
                </div>
            `).join('');
        })
        .catch(() => {
            grid.innerHTML = '<div class="error">Feil ved lasting av produkter</div>';
        });
}); 