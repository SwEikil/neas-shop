// JavaScript для сторінки оформлення замовлення
document.addEventListener('DOMContentLoaded', function() {
  // Отримання елементів
  const paymentOptions = document.querySelectorAll('input[name="payment"]');
  const cardDetails = document.querySelector('.card-details');
  const deliveryOptions = document.querySelectorAll('input[name="delivery"]');
  const deliveryCostElement = document.querySelector('.delivery-cost');
  const subtotalElement = document.querySelector('.subtotal');
  const totalPriceElement = document.querySelector('.total-price');
  const continueButton = document.querySelector('.continue-button');
  const orderItemsContainer = document.querySelector('.order-items');
  const formInputs = document.querySelectorAll('.form-group input');
  const helpIcons = document.querySelectorAll('.help-icon');

  // Запобігання одночасному відображенню підказок
  // Створюємо та видаляємо підказки на льоту
  let activeTooltip = null;

  helpIcons.forEach(icon => {
    // Зберігаємо текст підказки і видаляємо атрибут title, щоб стандартні підказки не з'являлися
    const tooltipText = icon.getAttribute('title');
    icon.setAttribute('data-tooltip', tooltipText);
    icon.removeAttribute('title');
    
    // Показуємо підказку при наведенні
    icon.addEventListener('mouseenter', function() {
      // Спочатку приховуємо попередню підказку, якщо вона є
      if (activeTooltip) {
        document.body.removeChild(activeTooltip);
        activeTooltip = null;
      }
      
      // Створюємо нову підказку
      const tooltip = document.createElement('div');
      tooltip.className = 'custom-tooltip';
      tooltip.textContent = this.getAttribute('data-tooltip');
      tooltip.style.position = 'fixed';
      tooltip.style.top = '10px';
      tooltip.style.left = '50%';
      tooltip.style.transform = 'translateX(-50%)';
      tooltip.style.backgroundColor = '#333';
      tooltip.style.color = '#fff';
      tooltip.style.padding = '8px 12px';
      tooltip.style.borderRadius = '6px';
      tooltip.style.fontSize = '13px';
      tooltip.style.maxWidth = '400px';
      tooltip.style.width = 'auto';
      tooltip.style.zIndex = '9999';
      tooltip.style.textAlign = 'center';
      tooltip.style.boxShadow = '0 4px 8px rgba(0, 0, 0, 0.2)';
      tooltip.style.opacity = '0';
      tooltip.style.transition = 'opacity 0.3s';
      
      document.body.appendChild(tooltip);
      
      // Запускаємо анімацію появи з невеликою затримкою
      setTimeout(() => { tooltip.style.opacity = '1'; }, 10);
      
      activeTooltip = tooltip;
    });
    
    // Приховуємо підказку, коли курсор відходить
    icon.addEventListener('mouseleave', function() {
      if (activeTooltip) {
        activeTooltip.style.opacity = '0';
        
        // Видаляємо елемент після закінчення анімації зникнення
        setTimeout(() => {
          if (activeTooltip && activeTooltip.parentNode) {
            document.body.removeChild(activeTooltip);
            activeTooltip = null;
          }
        }, 300);
      }
    });
    
    // При клікові на знак питання фокусуємо відповідне поле введення
    icon.addEventListener('click', function(e) {
      e.preventDefault();
      const formGroup = this.closest('.form-group');
      if (formGroup) {
        const input = formGroup.querySelector('input');
        if (input) {
          input.focus();
        }
      }
    });
  });

  // Завантаження даних корзини з localStorage
  const cart = JSON.parse(localStorage.getItem('neasCart')) || [];
  
  // Початкові суми
  let subtotal = calculateSubtotal(cart);
  let deliveryCost = 49; // Вартість доставки за замовчуванням (Hjemlevering)

  // Функція обчислення вартості товарів
  function calculateSubtotal(cartItems) {
    return cartItems.reduce((total, item) => total + (item.price * item.quantity), 0);
  }

  // Функція оновлення загальної суми
  function updateTotal() {
    const total = subtotal + deliveryCost;
    
    // Форматування сум для відображення
    subtotalElement.textContent = formatPrice(subtotal);
    deliveryCostElement.textContent = deliveryCost === 0 ? 'Gratis' : formatPrice(deliveryCost);
    totalPriceElement.textContent = formatPrice(total);
  }

  // Форматування ціни у норвезькому форматі
  function formatPrice(price) {
    return `${price.toFixed(2).replace('.', ',')} kr`;
  }
  
  // Відображення товарів замовлення
  function renderOrderItems() {
    // Очищаємо контейнер
    orderItemsContainer.innerHTML = '';
    
    // Якщо корзина порожня, перенаправляємо на сторінку корзини
    if (cart.length === 0) {
      window.location.href = 'cart.html';
      return;
    }
    
    // Додаємо кожен товар до списку
    cart.forEach(item => {
      const orderItem = document.createElement('div');
      orderItem.className = 'order-item';
      
      orderItem.innerHTML = `
        <img src="${item.image}" class="order-item-image">
        <div class="order-item-details">
          <div class="order-item-title">${item.name}</div>
          <div class="order-item-quantity">Antall: ${item.quantity}</div>
        </div>
        <div class="order-item-price">${formatPrice(item.price * item.quantity)}</div>
      `;
      
      orderItemsContainer.appendChild(orderItem);
    });
  }

  // Показ/приховування деталей картки в залежності від обраного способу оплати
  paymentOptions.forEach(option => {
    option.addEventListener('change', function() {
      // Якщо обрано кредитну карту (Visa або Mastercard)
      if (this.value === 'visa' || this.value === 'mastercard') {
        cardDetails.style.display = 'block';
      } else {
        cardDetails.style.display = 'none';
        
        // Якщо обрано Google Pay, можна додати додаткову логіку
        if (this.value === 'googlepay') {
          console.log('Google Pay обрано, додаткові дії не потрібні');
        }
      }
    });
  });

  // Зміна вартості доставки при виборі опції
  deliveryOptions.forEach(option => {
    option.addEventListener('change', function() {
      switch(this.value) {
        case 'home':
          deliveryCost = 49;
          break;
        case 'postnord':
        case 'postoffice':
          deliveryCost = 39;
          break;
        case 'store':
          deliveryCost = 0;
          break;
        default:
          deliveryCost = 49;
      }
      
      updateTotal();
    });
  });

  // Валідація полів форми під час введення
  formInputs.forEach(input => {
    // Встановлюємо текст помилки
    const errorMessage = input.nextElementSibling;
    if (errorMessage && errorMessage.classList.contains('error-message')) {
      errorMessage.textContent = input.dataset.error || 'Dette feltet er påkrevd';
    }
    
    // Додаємо обробник події input для реагування на зміни в реальному часі
    input.addEventListener('input', function() {
      // Перевіряємо валідність поля
      validateField(this);
      
      // Якщо поле стало валідним після виправлення, знімаємо виділення червоним
      if (this.checkValidity()) {
        this.style.borderColor = '';
      }
    });
    
    // Додаємо обробник події blur (втрата фокусу) для показу помилок
    input.addEventListener('blur', function() {
      // Додаємо клас для показу повідомлення про помилку, якщо поле невалідне
      this.classList.add('show-error');
      validateField(this);
    });
    
    // Додаємо обробник події focus (отримання фокусу)
    input.addEventListener('focus', function() {
      // Видаляємо клас помилки при фокусуванні
      this.classList.remove('show-error');
      
      // Показуємо відповідний знак питання
      const formGroup = this.closest('.form-group');
      if (formGroup) {
        const helpIcon = formGroup.querySelector('.help-icon');
        if (helpIcon) {
          helpIcon.classList.add('active');
          setTimeout(() => {
            helpIcon.classList.remove('active');
          }, 2000);
        }
      }
    });
  });
  
  // Функція валідації конкретного поля
  function validateField(field) {
    // Встановлюємо прапорець валідності
    let isValid = true;
    
    // Специфічна валідація для кожного типу поля
    switch(field.id) {
      case 'firstname':
      case 'lastname':
      case 'city':
        // Перевіряємо, що введено тільки літери
        isValid = /^[A-Za-zÆØÅæøå\s]+$/.test(field.value);
        break;
      case 'email':
        // Перевіряємо формат email
        isValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(field.value);
        break;
      case 'phone':
        // Перевіряємо, що введено 8 цифр
        isValid = /^[0-9]{8}$/.test(field.value);
        // Видаляємо всі нецифрові символи під час введення
        field.value = field.value.replace(/\D/g, '');
        break;
      case 'postal':
        // Перевіряємо, що введено 4 цифри
        isValid = /^[0-9]{4}$/.test(field.value);
        // Видаляємо всі нецифрові символи під час введення
        field.value = field.value.replace(/\D/g, '');
        break;
      case 'cardnumber':
        // Очищуємо поле від нецифрових символів для валідації
        const cleanValue = field.value.replace(/\D/g, '');
        // Перевіряємо довжину (має бути 16 цифр)
        isValid = cleanValue.length === 16;
        break;
      case 'expiry':
        // Перевіряємо формат MM/YY
        isValid = /^(0[1-9]|1[0-2])\/\d{2}$/.test(field.value);
        break;
      case 'cvv':
        // Перевіряємо, що введено 3 цифри
        isValid = /^[0-9]{3}$/.test(field.value);
        break;
    }
    
    // Встановлюємо стиль поля в залежності від валідності
    if (!isValid && field.value.trim() !== '') {
      field.setCustomValidity(field.dataset.error || 'Dette feltet er ugyldig');
      field.style.borderColor = '#FF5252';
    } else {
      field.setCustomValidity('');
      
      // Повертаємо нормальний стиль, якщо поле валідне
      if (field.value.trim() !== '') {
        field.style.borderColor = '#4CAF50';
      } else {
        field.style.borderColor = '';
      }
    }
    
    return field.checkValidity();
  }

  // Обробка подання форми
  if (continueButton) {
    continueButton.addEventListener('click', function(e) {
      e.preventDefault();
      
      // Показуємо помилки для всіх полів
      formInputs.forEach(input => {
        input.classList.add('show-error');
        validateField(input);
      });
      
      // Виконуємо валідацію форми
      const isValid = validateForm();
      
      if (isValid) {
        // Зберігаємо замовлення в історії замовлень
        saveOrderToHistory();
        
        // Очищаємо корзину після успішного замовлення
        localStorage.setItem('neasCart', JSON.stringify([]));
        
        // Показуємо повідомлення про успіх
        showSuccessMessage();
        
        // Перенаправлення на головну сторінку через 3 секунди
        setTimeout(() => {
          window.location.href = '../maine.html';
        }, 3000);
      } else {
        // Прокручуємо до першого невалідного поля
        const firstInvalidField = document.querySelector('.form-group input:invalid');
        if (firstInvalidField) {
          firstInvalidField.scrollIntoView({ behavior: 'smooth', block: 'center' });
          firstInvalidField.focus();
        }
      }
    });
  }

  // Функція показу повідомлення про успішне оформлення замовлення
  function showSuccessMessage() {
    // Створюємо елемент повідомлення
    const successMessage = document.createElement('div');
    successMessage.className = 'success-message';
    successMessage.innerHTML = `
      <div class="success-icon">✓</div>
      <h3>Takk for din bestilling!</h3>
      <p>Din ordre er bekreftet. Du vil motta en bekreftelse på e-post straks.</p>
    `;
    
    // Додаємо стилі для повідомлення
    const style = document.createElement('style');
    style.textContent = `
      .success-message {
        position: fixed;
        top: 50%;
        left: 50%;
        transform: translate(-50%, -50%);
        background-color: #fff;
        padding: 30px;
        border-radius: 8px;
        box-shadow: 0 10px 30px rgba(0, 0, 0, 0.2);
        text-align: center;
        z-index: 1000;
        max-width: 400px;
        width: 90%;
        animation: fadeIn 0.5s forwards;
      }
      
      .success-icon {
        width: 60px;
        height: 60px;
        background-color: #4CAF50;
        color: white;
        font-size: 30px;
        border-radius: 50%;
        display: flex;
        align-items: center;
        justify-content: center;
        margin: 0 auto 20px;
      }
      
      .success-message h3 {
        color: #333;
        margin-bottom: 10px;
      }
      
      .success-message p {
        color: #666;
      }
      
      @keyframes fadeIn {
        from { opacity: 0; transform: translate(-50%, -60%); }
        to { opacity: 1; transform: translate(-50%, -50%); }
      }
    `;
    document.head.appendChild(style);
    
    // Додаємо темне тло
    const overlay = document.createElement('div');
    overlay.className = 'success-overlay';
    overlay.style.cssText = `
      position: fixed;
      top: 0;
      left: 0;
      right: 0;
      bottom: 0;
      background-color: rgba(0, 0, 0, 0.7);
      z-index: 999;
      animation: fadeIn 0.3s forwards;
    `;
    
    // Додаємо до документу
    document.body.appendChild(overlay);
    document.body.appendChild(successMessage);
  }

  // Функція валідації форми
  function validateForm() {
    // Отримуємо всі обов'язкові поля
    const requiredFields = document.querySelectorAll('input[required]');
    let isValid = true;
    
    // Перевіряємо кожне поле
    requiredFields.forEach(field => {
      if (!validateField(field)) {
        isValid = false;
      }
    });
    
    // Перевіряємо поля для кредитної картки, якщо обрано відповідний спосіб оплати
    const selectedPayment = document.querySelector('input[name="payment"]:checked').value;
    
    if (selectedPayment === 'visa' || selectedPayment === 'mastercard') {
      const cardFields = document.querySelectorAll('.card-details input');
      
      cardFields.forEach(field => {
        field.classList.add('show-error');
        if (!field.value.trim()) {
          field.setCustomValidity('Dette feltet er påkrevd');
          field.style.borderColor = '#FF5252';
          isValid = false;
        } else {
          field.setCustomValidity('');
        }
      });
    }
    
    return isValid;
  }

  // Додаємо маску для номера картки
  const cardNumberInput = document.getElementById('cardnumber');
  if (cardNumberInput) {
    cardNumberInput.addEventListener('input', function(e) {
      let value = e.target.value.replace(/\D/g, '').slice(0, 16);
      let formattedValue = '';
      
      for (let i = 0; i < value.length; i++) {
        if (i > 0 && i % 4 === 0) {
          formattedValue += ' ';
        }
        formattedValue += value[i];
      }
      
      e.target.value = formattedValue;
      validateField(this);
    });
  }

  // Додаємо маску для дати закінчення терміну дії картки
  const expiryInput = document.getElementById('expiry');
  if (expiryInput) {
    expiryInput.addEventListener('input', function(e) {
      let value = e.target.value.replace(/\D/g, '').slice(0, 4);
      let formattedValue = '';
      
      if (value.length > 0) {
        formattedValue = value.slice(0, 2);
        
        if (value.length > 2) {
          formattedValue += '/' + value.slice(2);
        }
      }
      
      e.target.value = formattedValue;
      validateField(this);
    });
  }

  // Додаємо маску для CVV
  const cvvInput = document.getElementById('cvv');
  if (cvvInput) {
    cvvInput.addEventListener('input', function(e) {
      e.target.value = e.target.value.replace(/\D/g, '').slice(0, 3);
      validateField(this);
    });
  }

  // Відображаємо товари замовлення
  renderOrderItems();
  
  // Оновлюємо загальну суму при завантаженні сторінки
  updateTotal();
  
  // Налаштування початкового стану деталей картки
  const initialPayment = document.querySelector('input[name="payment"]:checked');
  if (initialPayment && (initialPayment.value === 'visa' || initialPayment.value === 'mastercard')) {
    cardDetails.style.display = 'block';
  } else {
    cardDetails.style.display = 'none';
  }

  // Функція для збереження замовлення в історії
  function saveOrderToHistory() {
    const currentUser = getCurrentUser();
    
    if (!currentUser) {
      console.log('Користувач не авторизований, замовлення збережено без прив\'язки до акаунту');
      return;
    }
    
    // Отримуємо дані форми
    const formData = {
      firstname: document.getElementById('firstname').value,
      lastname: document.getElementById('lastname').value,
      email: document.getElementById('email').value,
      phone: document.getElementById('phone').value,
      address: document.getElementById('address').value,
      postal: document.getElementById('postal').value,
      city: document.getElementById('city').value,
      deliveryMethod: document.querySelector('input[name="delivery"]:checked').value,
      paymentMethod: document.querySelector('input[name="payment"]:checked').value
    };
    
    // Створюємо об'єкт замовлення
    const order = {
      id: generateOrderId(),
      date: new Date().toISOString(),
      status: 'Behandles', // "Обробляється"
      items: cart,
      customer: formData,
      subtotal: subtotal,
      deliveryCost: deliveryCost,
      total: subtotal + deliveryCost
    };
    
    // Отримуємо поточні замовлення з localStorage або створюємо новий масив
    const userOrders = JSON.parse(localStorage.getItem(`orders_${currentUser.id}`)) || [];
    
    // Додаємо нове замовлення
    userOrders.push(order);
    
    // Зберігаємо оновлений список замовлень
    localStorage.setItem(`orders_${currentUser.id}`, JSON.stringify(userOrders));
    
    console.log('Замовлення збережено в історії', order);
  }
  
  // Функція для отримання поточного користувача
  function getCurrentUser() {
    return JSON.parse(localStorage.getItem('neas_current_user')) || null;
  }
  
  // Функція для генерації унікального ID замовлення
  function generateOrderId() {
    return 'ORD-' + Math.random().toString(36).substr(2, 9).toUpperCase();
  }
}); 