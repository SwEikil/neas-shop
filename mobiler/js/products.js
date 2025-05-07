// products.js
// Скрипт для підвантаження та відображення товарів з API

const CATEGORY = '1746563841603';
const API_URL = `/api/products?category=${encodeURIComponent(CATEGORY)}`;

document.addEventListener('DOMContentLoaded', function() {
    const grid = document.querySelector('.mobiler-products-grid');
    const outOfStockMsg = `
        <div class="no-products-message" style="grid-column: 1 / -1; text-align: center; font-size: 1.2rem; color: #888; padding: 40px 0;">
            Produktet er for øyeblikket utsolgt
        </div>
    `;

    const scalesSVG = `<img src="../img/scales.svg" alt="Sammenlign" style="width:28px;height:28px;display:block;">`;
    const favoriteSVG = `<img src="../img/favorite.svg" alt="Favoritt" style="width:28px;height:28px;display:block;">`;

    fetch(API_URL)
        .then(response => response.json())
        .then(products => {
            console.log('Отримані товари:', products);
            if (!products || products.length === 0) {
                grid.innerHTML = outOfStockMsg;
                return;
            }
            grid.innerHTML = products.map(product => {
                const rating = product.rating ? Number(product.rating).toFixed(1) : '0.0';
                const reviews = product.reviewsCount || 0;
                let stars = '';
                for (let i = 1; i <= 5; i++) {
                    if (rating >= i) stars += '<span class="star" style="color:#003D2D;font-size:1.2em;">★</span>';
                    else stars += '<span class="star" style="color:#bbb;font-size:1.2em;">☆</span>';
                }
                return `
                    <div class="mobiler-product-card modern-card" data-product-id="${product._id || product.id}" style="position:relative;">
                        <div class="product-actions" style="position:absolute;top:8px;left:8px;right:8px;display:flex;justify-content:space-between;z-index:2;">
                            <button class="scales-btn" aria-label="Sammenlign" style="background:none;border:none;padding:0;cursor:pointer;">
                                <img src="../img/scales.svg" alt="Sammenlign" style="width:28px;height:28px;display:block;">
                            </button>
                            <button class="favorite-btn" aria-label="Favoritt" style="background:none;border:none;padding:0;cursor:pointer;">
                                <img src="../img/favorite.svg" alt="Favoritt" style="width:28px;height:28px;display:block;">
                            </button>
                        </div>
                        <img class="product-image" src="${(product.images && product.images[0]) || product.image || '../img/placeholder.jpg'}" alt="${product.name}">
                        <div class="product-info">
                            <div class="product-title" style="font-size:1.13em;font-weight:600;color:#222;margin-bottom:4px;">${product.name}</div>
                            <div class="product-rating-row" style="margin-bottom:6px;display:flex;align-items:center;gap:6px;justify-content:center;">
                                <span class="stars">${stars}</span>
                                <span class="rating-value" style="font-weight:700;color:#222;font-size:1em;">${rating}</span>
                                <span class="reviews-count" style="color:#888;font-size:0.95em;">(${reviews} Anmeldelser)</span>
                            </div>
                            <div class="product-price" style="font-size:2em;font-weight:900;color:#003D2D;margin-top:10px;margin-bottom:0;text-align:left;width:100%;">${product.price}kr</div>
                        </div>
                    </div>
                `;
            }).join('');
        })
        .catch(error => {
            console.error('Помилка при завантаженні товарів:', error);
            grid.innerHTML = '<div class="error">Feil ved lasting av produkter</div>';
        });
}); 