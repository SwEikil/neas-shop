// Клас для роботи з корзиною покупок
class ShoppingCart {
  constructor() {
    // Ініціалізація корзини при завантаженні сторінки
    this.cart = JSON.parse(localStorage.getItem('neasCart')) || [];
    this.cartContainer = document.querySelector('.cart-items');
    this.emptyCartMessage = document.querySelector('.empty-cart-message');
    this.subtotalElement = document.querySelector('.subtotal');
    this.totalPriceElement = document.querySelector('.total-price');
    this.cartCounterElement = document.querySelector('.cart-counter');
    this.clearCartBtn = document.querySelector('.clear-cart-btn');
    this.checkoutBtn = document.querySelector('.checkout-btn');
    
    this.deliveryCost = 49; // Базова вартість доставки в кронах
    this.deliveryCostElement = document.querySelector('.delivery-cost');
    
    // Ініціалізуємо відображення корзини
    this.init();
  }
  
  // Ініціалізація корзини
  init() {
    // Оновлюємо відображення корзини
    this.renderCart();
    this.updateCartCounter();
    
    // Додаємо обробники подій
    if (this.clearCartBtn) {
      this.clearCartBtn.addEventListener('click', () => this.clearCart());
    }
    
    if (this.checkoutBtn) {
      this.checkoutBtn.addEventListener('click', () => this.checkout());
    }
    
    // Підписуємося на зміни в localStorage, щоб синхронізувати корзину між різними вкладками
    window.addEventListener('storage', (e) => {
      if (e.key === 'neasCart') {
        this.cart = JSON.parse(e.newValue) || [];
        this.renderCart();
        this.updateCartCounter();
      }
    });
  }
  
  // Додавання товару в корзину
  addToCart(product) {
    // Перевіряємо, чи існує товар з таким ID в корзині
    const existingItem = this.cart.find(item => item.id === product.id);
    
    if (existingItem) {
      // Якщо товар вже є в корзині, додаємо вказану кількість
      existingItem.quantity += product.quantity || 1;
    } else {
      // Якщо товару немає, додаємо його з вказаною кількістю або 1 за замовчуванням
      this.cart.push({
        id: product.id,
        name: product.name,
        price: product.price,
        image: product.image,
        quantity: product.quantity || 1
      });
    }
    
    // Зберігаємо зміни в localStorage та оновлюємо інтерфейс
    this.saveCart();
    this.renderCart();
    this.updateCartCounter();
    
    // Показуємо повідомлення про успішне додавання
    this.showNotification(`${product.name} додано до кошика`);
  }
  
  // Видалення товару з корзини
  removeFromCart(productId) {
    this.cart = this.cart.filter(item => item.id !== productId);
    this.saveCart();
    this.renderCart();
    this.updateCartCounter();
  }
  
  // Зміна кількості товару
  updateQuantity(productId, quantity) {
    const item = this.cart.find(item => item.id === productId);
    
    if (item) {
      item.quantity = quantity;
      
      // Якщо кількість стає 0 або менше, видаляємо товар
      if (item.quantity <= 0) {
        this.removeFromCart(productId);
      } else {
        this.saveCart();
        this.renderCart();
        this.updateCartCounter();
      }
    }
  }
  
  // Збільшення кількості товару на 1
  incrementQuantity(productId) {
    const item = this.cart.find(item => item.id === productId);
    if (item) {
      item.quantity += 1;
      this.saveCart();
      this.renderCart();
      this.updateCartCounter();
    }
  }
  
  // Зменшення кількості товару на 1
  decrementQuantity(productId) {
    const item = this.cart.find(item => item.id === productId);
    if (item && item.quantity > 1) {
      item.quantity -= 1;
      this.saveCart();
      this.renderCart();
      this.updateCartCounter();
    } else if (item && item.quantity <= 1) {
      // Якщо кількість стає 0, видаляємо товар
      this.removeFromCart(productId);
    }
  }
  
  // Очищення корзини
  clearCart() {
    if (confirm('Er du sikker på at du vil slette alle produktene fra handlekurven?')) {
      this.cart = [];
      this.saveCart();
      this.renderCart();
      this.updateCartCounter();
    }
  }
  
  // Відображення товарів в корзині
  renderCart() {
    if (!this.cartContainer) return;
    
    // Очищаємо контейнер від попереднього вмісту
    while (this.cartContainer.firstChild) {
      this.cartContainer.removeChild(this.cartContainer.firstChild);
    }
    
    // Якщо корзина порожня, показуємо відповідне повідомлення
    if (this.cart.length === 0) {
      if (this.emptyCartMessage) {
        this.cartContainer.appendChild(this.emptyCartMessage);
      } else {
        const emptyMessage = document.createElement('div');
        emptyMessage.className = 'empty-cart-message';
        
        const emptyText = document.createElement('p');
        emptyText.textContent = 'Din handlekurv er tom';
        
        const continueShoppingBtn = document.createElement('a');
        continueShoppingBtn.href = '../maine.html';
        continueShoppingBtn.className = 'continue-shopping-btn';
        continueShoppingBtn.textContent = 'Fortsett å handle';
        
        emptyMessage.appendChild(emptyText);
        emptyMessage.appendChild(continueShoppingBtn);
        
        this.cartContainer.appendChild(emptyMessage);
      }
    } else {
      // Приховуємо повідомлення про порожню корзину
      if (this.emptyCartMessage && this.emptyCartMessage.parentNode === this.cartContainer) {
        this.cartContainer.removeChild(this.emptyCartMessage);
      }
      
      // Додаємо кожен товар у корзину
      this.cart.forEach(item => {
        const cartItem = document.createElement('div');
        cartItem.className = 'cart-item';
        cartItem.dataset.id = item.id;
        
        const itemImage = document.createElement('img');
        itemImage.className = 'cart-item-image';
        itemImage.src = item.image;
        itemImage.alt = item.name;
        
        const itemDetails = document.createElement('div');
        itemDetails.className = 'cart-item-details';
        
        const itemTitle = document.createElement('a');
        itemTitle.className = 'cart-item-title';
        itemTitle.href = `../product/product.html?id=${item.id}`;
        itemTitle.textContent = item.name;
        
        const itemPrice = document.createElement('div');
        itemPrice.className = 'cart-item-price';
        itemPrice.textContent = this.formatPrice(item.price * item.quantity);
        
        itemDetails.appendChild(itemTitle);
        itemDetails.appendChild(itemPrice);
        
        const itemActions = document.createElement('div');
        itemActions.className = 'cart-item-actions';
        
        const quantityControls = document.createElement('div');
        quantityControls.className = 'quantity-controls';
        
        const decrementBtn = document.createElement('button');
        decrementBtn.className = 'quantity-btn minus';
        decrementBtn.textContent = '-';
        decrementBtn.addEventListener('click', () => this.decrementQuantity(item.id));
        
        const quantityInput = document.createElement('input');
        quantityInput.className = 'quantity-input';
        quantityInput.type = 'number';
        quantityInput.min = '1';
        quantityInput.value = item.quantity;
        quantityInput.addEventListener('change', e => {
          const newQuantity = parseInt(e.target.value, 10);
          if (!isNaN(newQuantity) && newQuantity > 0) {
            this.updateQuantity(item.id, newQuantity);
          } else {
            e.target.value = item.quantity;
          }
        });
        
        const incrementBtn = document.createElement('button');
        incrementBtn.className = 'quantity-btn plus';
        incrementBtn.textContent = '+';
        incrementBtn.addEventListener('click', () => this.incrementQuantity(item.id));
        
        quantityControls.appendChild(decrementBtn);
        quantityControls.appendChild(quantityInput);
        quantityControls.appendChild(incrementBtn);
        
        const removeBtn = document.createElement('button');
        removeBtn.className = 'remove-item-btn';
        removeBtn.title = 'Fjern fra handlekurven';
        
        const removeIcon = document.createElement('img');
        removeIcon.src = '../img/Trash 2.svg';
        removeIcon.alt = 'Remove';
        
        removeBtn.appendChild(removeIcon);
        removeBtn.addEventListener('click', () => this.removeFromCart(item.id));
        
        itemActions.appendChild(quantityControls);
        itemActions.appendChild(removeBtn);
        
        cartItem.appendChild(itemImage);
        cartItem.appendChild(itemDetails);
        cartItem.appendChild(itemActions);
        
        this.cartContainer.appendChild(cartItem);
      });
    }
    
    // Оновлюємо суму
    this.updateTotal();
  }
  
  // Оновлення лічильника товарів у корзині
  updateCartCounter() {
    if (this.cartCounterElement) {
      const totalItems = this.cart.reduce((total, item) => total + item.quantity, 0);
      this.cartCounterElement.textContent = totalItems;
      
      // Показуємо або приховуємо лічильник в залежності від кількості товарів
      this.cartCounterElement.style.display = totalItems > 0 ? 'flex' : 'none';
    }
  }
  
  // Оновлення суми товарів і загальної суми
  updateTotal() {
    // Обчислюємо підсумкову суму товарів
    const subtotal = this.cart.reduce((total, item) => total + (item.price * item.quantity), 0);
    
    // Визначаємо вартість доставки (безкоштовно від певної суми)
    const deliveryCost = subtotal >= 1000 ? 0 : this.deliveryCost;
    
    // Обчислюємо загальну суму з доставкою
    const total = subtotal + deliveryCost;
    
    // Відображаємо суми
    if (this.subtotalElement) {
      this.subtotalElement.textContent = this.formatPrice(subtotal);
    }
    
    if (this.deliveryCostElement) {
      this.deliveryCostElement.textContent = deliveryCost === 0 ? 'Gratis' : this.formatPrice(deliveryCost);
    }
    
    if (this.totalPriceElement) {
      this.totalPriceElement.textContent = this.formatPrice(total);
    }
  }
  
  // Форматування ціни
  formatPrice(price) {
    return `${price.toFixed(2).replace('.', ',')} kr`;
  }
  
  // Збереження корзини в localStorage
  saveCart() {
    localStorage.setItem('neasCart', JSON.stringify(this.cart));
  }
  
  // Показ повідомлення при додаванні товару
  showNotification(message) {
    // Перевіряємо, чи існує елемент повідомлення
    let notification = document.querySelector('.cart-notification');
    
    // Якщо елемент не існує, створюємо його
    if (!notification) {
      notification = document.createElement('div');
      notification.className = 'cart-notification';
      document.body.appendChild(notification);
    }
    
    // Задаємо текст повідомлення
    notification.textContent = message;
    
    // Показуємо повідомлення
    notification.classList.add('show');
    
    // Автоматично приховуємо повідомлення через 3 секунди
    setTimeout(() => {
      notification.classList.remove('show');
    }, 3000);
  }
  
  // Перехід до оформлення замовлення
  checkout() {
    // Перевірка наявності товарів у корзині
    if (this.cart.length === 0) {
      alert('Din handlekurv er tom. Legg til produkter før du går til betaling.');
      return;
    }
    
    // Перенаправлення на сторінку оформлення замовлення
    window.location.href = 'checkout.html';
  }
}

// Функція для отримання товару з основної сторінки і додавання його в корзину
function setupAddToCartButtons() {
  // Отримуємо всі кнопки "Додати в корзину" на сторінці
  const addToCartButtons = document.querySelectorAll('.add-to-cart-btn');
  
  // Додаємо обробник подій для кожної кнопки
  addToCartButtons.forEach(button => {
    // Пропускаємо кнопки в модальному вікні, оскільки вони вже обробляються в script.js
    if (button.closest('.product-modal-actions')) {
      return;
    }
    
    // Додаємо обробник тільки якщо він ще не був доданий
    if (!button._hasCartEventListener) {
      button._hasCartEventListener = true;
      button.addEventListener('click', function(event) {
        // Запобігаємо стандартній поведінці кнопки
        event.preventDefault();
        
        // Отримуємо батьківський елемент - картку товару
        const productCard = this.closest('.product-card');
        
        if (productCard) {
          const productId = productCard.dataset.productId;
          const productName = productCard.querySelector('h3').textContent;
          const productPrice = productCard.querySelector('.price').textContent;
          let productImage = '';
          
          // Знаходимо основне зображення товару (не іконки кнопок)
          const images = productCard.querySelectorAll('img');
          for(let img of images) {
            if (!img.closest('.product-actions')) {
              productImage = img.src;
              break;
            }
          }
          
          // Створюємо об'єкт товару
          const product = {
            id: productId,
            name: productName,
            price: parseFloat(productPrice.replace(/[^0-9,]/g, '').replace(',', '.')),
            image: productImage,
            quantity: 1
          };
          
          // Додаємо товар до корзини
          cart.addToCart(product);
        }
      });
    }
  });
}

// Оновлюємо посилання на кошик в хедері
function updateCartLink() {
  const cartLinks = document.querySelectorAll('.nav-item a[href="#"]');
  
  cartLinks.forEach(link => {
    if (link.querySelector('img[src*="shopping-cart"]')) {
      link.href = 'Handlekurv/cart.html';
    }
  });
}

// При завантаженні документа ініціалізуємо корзину
document.addEventListener('DOMContentLoaded', function() {
  // Створюємо екземпляр корзини
  window.cart = new ShoppingCart();
  
  // Налаштовуємо кнопки "Додати в корзину"
  setupAddToCartButtons();
  
  // Оновлюємо посилання на кошик в хедері
  updateCartLink();
  
  // Додаємо стилі для повідомлень
  const style = document.createElement('style');
  style.textContent = `
    .cart-notification {
      position: fixed;
      bottom: 20px;
      right: 20px;
      background-color: #003D2D;
      color: white;
      padding: 12px 20px;
      border-radius: 8px;
      opacity: 0;
      visibility: hidden;
      transform: translateY(10px);
      transition: all 0.3s ease;
      z-index: 1000;
      box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
    }
    
    .cart-notification.show {
      opacity: 1;
      visibility: visible;
      transform: translateY(0);
    }
  `;
  document.head.appendChild(style);
}); 