document.addEventListener('DOMContentLoaded', function() {
    // Get DOM elements
    const editProfileBtn = document.querySelector('.edit-profile-btn');
    const profileInputs = document.querySelectorAll('.details-group input');
    const logoutBtn = document.querySelector('.logout-btn');
    const profileImageInput = document.querySelector('#profile-image-input');
    const profileImage = document.querySelector('.profile-image img');

    // Initialize input states
    let isEditMode = false;
    profileInputs.forEach(input => {
        input.readOnly = true;
    });

    // Toggle edit mode
    editProfileBtn.addEventListener('click', function() {
        isEditMode = !isEditMode;
        
        if (isEditMode) {
            // Enable editing
            profileInputs.forEach(input => {
                input.readOnly = false;
                input.style.borderBottom = '1px solid #003D2D';
            });
            editProfileBtn.textContent = 'Lagre endringer';
        } else {
            // Save changes and disable editing
            profileInputs.forEach(input => {
                input.readOnly = true;
                input.style.borderBottom = 'none';
            });
            editProfileBtn.textContent = 'Rediger profil';
            
            // Here you would typically send the updated data to your backend
            saveProfileChanges();
        }
    });

    // Handle profile image change
    if (profileImageInput) {
        profileImageInput.addEventListener('change', function(e) {
            const file = e.target.files[0];
            if (file) {
                const reader = new FileReader();
                reader.onload = function(e) {
                    profileImage.src = e.target.result;
                    // Here you would typically upload the image to your backend
                    uploadProfileImage(file);
                };
                reader.readAsDataURL(file);
            }
        });
    }

    // Handle logout
    if (logoutBtn) {
        logoutBtn.addEventListener('click', function() {
            UserManager.logout();
        });
    }

    // Function to save profile changes
    function saveProfileChanges() {
        const updatedData = {};
        profileInputs.forEach(input => {
            updatedData[input.name] = input.value;
        });

        // Example API call - replace with your actual API endpoint
        fetch('/api/profile/update', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(updatedData)
        })
        .then(response => response.json())
        .then(data => {
            // Handle success - maybe show a notification
            console.log('Profile updated successfully');
        })
        .catch(error => {
            // Handle error - show error message
            console.error('Error updating profile:', error);
        });
    }

    // Function to upload profile image
    function uploadProfileImage(file) {
        const formData = new FormData();
        formData.append('image', file);

        // Example API call - replace with your actual API endpoint
        fetch('/api/profile/upload-image', {
            method: 'POST',
            body: formData
        })
        .then(response => response.json())
        .then(data => {
            // Handle success - maybe show a notification
            console.log('Profile image updated successfully');
        })
        .catch(error => {
            // Handle error - show error message
            console.error('Error uploading profile image:', error);
        });
    }

    // Function to handle logout
    function handleLogout() {
        UserManager.logout();
    }

    // Store the current profile content HTML as a template
    const profileDetailsTemplate = `
        <h2>Profildetaljer</h2>
        
        <div class="profile-info">
            <div class="profile-image">
                <img src="../img/Frame 43.png" alt="Profile Image">
                <input type="file" id="profile-image-input" accept="image/*" style="display: none;">
            </div>
            
            <div class="contact-info">
                <div class="info-group">
                    <label>Email</label>
                    <p>email.email@gmail.com</p>
                </div>
                <div class="info-group">
                    <label>Mobil</label>
                    <p>+47 93 94 84 11</p>
                </div>
            </div>
        </div>

        <div class="profile-details">
            <div class="details-row">
                <div class="details-group">
                    <label>Navn</label>
                    <input type="text" name="name" value="Ola Nordmann" readonly>
                </div>
                <div class="details-group">
                    <label>Kallenavn</label>
                    <input type="text" name="nickname" value="Ola" readonly>
                </div>
            </div>

            <div class="details-row">
                <div class="details-group">
                    <label>Passord</label>
                    <input type="password" name="password" value="••••••••••••" readonly>
                </div>
                <div class="details-group">
                    <label>Adresse</label>
                    <input type="text" name="address" value="Eksemplegate 12, 3385 Kristiansund" readonly>
                </div>
            </div>
        </div>

        <button class="edit-profile-btn">Rediger profil</button>
    `;

    // Templates for different sections
    const templates = {
        'Profildetaljer': profileDetailsTemplate,
        'Ordrehistorikk': `
            <div class="order-history-header">
                <h2>Mine ordrehistorikk</h2>
                <div class="sort-dropdown">
                    <label>Sorter etter</label>
                    <select id="orderSort">
                        <option value="date-desc">Nyeste først</option>
                        <option value="date-asc">Eldste først</option>
                        <option value="total-desc">Høyeste pris</option>
                        <option value="total-asc">Laveste pris</option>
                    </select>
                </div>
            </div>
            <div id="ordersContainer" class="orders-list">
                <!-- Orders will be loaded here dynamically -->
                <div class="no-orders-message" style="display: none;">
                    <p>Du har ingen ordrer ennå.</p>
                    <a href="../maine.html" class="shop-now-btn">Handle nå</a>
                </div>
            </div>
        `,
        'Favoritter': `
            <div class="favorites-header">
                <h2>Mine favoritter</h2>
                <div class="favorites-actions">
                    <button class="delete-all">
                        <img src="../img/Trash 2.svg" alt="Slett">
                        Slett liste
                    </button>
                    <button class="select-all">
                        <img src="../img/Square.svg" alt="Marker">
                        Marker alle
                    </button>
                </div>
            </div>
            <div class="favorites-grid">
                <div class="product-card">
                    <div class="card-actions">
                        <button class="remove-btn">
                            <img src="../img/Trash 2.svg" alt="Slett">
                        </button>
                        <button class="select-btn">
                            <img src="../img/Square.svg" alt="Velg">
                        </button>
                    </div>
                    <img src="../img/iFFALCON 55.svg" alt="iFFALCON TV" class="product-image">
                    <div class="product-info">
                        <h3>iFFALCON 55" U64 4K TV (2024)</h3>
                        <div class="price-cart">
                            <span class="price">7990kr</span>
                            <button class="add-to-cart">
                                <img src="../img/cart.svg" alt="Handlekurv">
                            </button>
                        </div>
                    </div>
                </div>

                <div class="product-card">
                    <div class="card-actions">
                        <button class="remove-btn">
                            <img src="../img/Trash 2.svg" alt="Slett">
                        </button>
                        <button class="select-btn">
                            <img src="../img/Square.svg" alt="Velg">
                        </button>
                    </div>
                    <img src="../img/lenovo chromebook.svg" alt="Lenovo Chromebook" class="product-image">
                    <div class="product-info">
                        <h3>Lenovo Chromebook IdeaPad 3 Celeron/4/64 15.6" bærbar PC</h3>
                        <div class="price-cart">
                            <span class="price">2295kr</span>
                            <button class="add-to-cart">
                                <img src="../img/cart.svg" alt="Handlekurv">
                            </button>
                        </div>
                    </div>
                </div>

                <div class="product-card">
                    <div class="card-actions">
                        <button class="remove-btn">
                            <img src="../img/Trash 2.svg" alt="Slett">
                        </button>
                        <button class="select-btn">
                            <img src="../img/Square.svg" alt="Velg">
                        </button>
                    </div>
                    <img src="../img/Verbatim BD-R 8x.svg" alt="Verbatim BD-R" class="product-image">
                    <div class="product-info">
                        <h3>Verbatim BD-R 8x, 10-pack</h3>
                        <div class="price-cart">
                            <span class="price">97kr</span>
                            <button class="add-to-cart">
                                <img src="../img/cart.svg" alt="Handlekurv">
                            </button>
                        </div>
                    </div>
                </div>

                <div class="product-card">
                    <div class="card-actions">
                        <button class="remove-btn">
                            <img src="../img/Trash 2.svg" alt="Slett">
                        </button>
                        <button class="select-btn">
                            <img src="../img/Square.svg" alt="Velg">
                        </button>
                    </div>
                    <img src="../img/logitech G pro X 2.svg" alt="Logitech G Pro X 2" class="product-image">
                    <div class="product-info">
                        <h3>Logitech G Pro X 2 Lightspeed trådløst gaming headset (sort)</h3>
                        <div class="price-cart">
                            <span class="price">1995kr</span>
                            <button class="add-to-cart">
                                <img src="../img/cart.svg" alt="Handlekurv">
                            </button>
                        </div>
                    </div>
                </div>

                <div class="product-card">
                    <div class="card-actions">
                        <button class="remove-btn">
                            <img src="../img/Trash 2.svg" alt="Slett">
                        </button>
                        <button class="select-btn">
                            <img src="../img/Square.svg" alt="Velg">
                        </button>
                    </div>
                    <img src="../img/Lenovo IdeaPad Slim 5+.svg" alt="Lenovo IdeaPad" class="product-image">
                    <div class="product-info">
                        <h3>Lenovo IdeaPad Slim 5+ Snap 4K/16/512/SD/LED 14" bærbar PC</h3>
                        <div class="price-cart">
                            <span class="price">9399kr</span>
                            <button class="add-to-cart">
                                <img src="../img/cart.svg" alt="Handlekurv">
                            </button>
                        </div>
                    </div>
                </div>

                <div class="product-card">
                    <div class="card-actions">
                        <button class="remove-btn">
                            <img src="../img/Trash 2.svg" alt="Slett">
                        </button>
                        <button class="select-btn">
                            <img src="../img/Square.svg" alt="Velg">
                        </button>
                    </div>
                    <img src="../img/LaCie Rugged.svg" alt="LaCie Rugged" class="product-image">
                    <div class="product-info">
                        <h3>LaCie Rugged USB-C 4 TB bærbar harddisk</h3>
                        <div class="price-cart">
                            <span class="price">2090kr</span>
                            <button class="add-to-cart">
                                <img src="../img/cart.svg" alt="Handlekurv">
                            </button>
                        </div>
                    </div>
                </div>

                <div class="product-card">
                    <div class="card-actions">
                        <button class="remove-btn">
                            <img src="../img/Trash 2.svg" alt="Slett">
                        </button>
                        <button class="select-btn">
                            <img src="../img/Square.svg" alt="Velg">
                        </button>
                    </div>
                    <img src="../img/Google TV Streamer.svg" alt="Google TV Streamer" class="product-image">
                    <div class="product-info">
                        <h3>Google TV Streamer (4K) og Google TV Streamer Voice Remote</h3>
                        <div class="price-cart">
                            <span class="price">1390kr</span>
                            <button class="add-to-cart">
                                <img src="../img/cart.svg" alt="Handlekurv">
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        `,
        'Innstillinger': `
            <h2>Innstillinger</h2>

            <div class="settings-section">
                <h3>Språk og visning</h3>
                
                <div class="setting-group">
                    <div class="setting-row">
                        <span>Språk</span>
                        <div class="toggle-switch">
                            <span class="toggle-label">Norsk</span>
                            <label class="switch">
                                <input type="checkbox" checked>
                                <span class="slider round"></span>
                            </label>
                        </div>
                    </div>

                    <div class="setting-row">
                        <span>Tema</span>
                        <div class="toggle-switch">
                            <span class="toggle-label">Lys</span>
                            <label class="switch">
                                <input type="checkbox" checked>
                                <span class="slider round"></span>
                            </label>
                        </div>
                    </div>
                </div>
            </div>

            <div class="settings-section">
                <h3>Varslinger</h3>
                
                <div class="setting-group">
                    <div class="checkbox-row">
                        <label class="checkbox-container">
                            <input type="checkbox">
                            <span class="checkmark"></span>
                            <span>Motta e-post om nye kampanjer</span>
                        </label>
                    </div>

                    <div class="checkbox-row">
                        <label class="checkbox-container">
                            <input type="checkbox">
                            <span class="checkmark"></span>
                            <span>Varsle deg om bestillingsstatus</span>
                        </label>
                    </div>

                    <div class="checkbox-row">
                        <label class="checkbox-container">
                            <input type="checkbox">
                            <span class="checkmark"></span>
                            <span>Motta påminnelser om en ufullstendig bestilling</span>
                        </label>
                    </div>
                </div>
            </div>

            <div class="settings-section">
                <h3>Personvern</h3>
                
                <div class="setting-group">
                    <a href="#" class="text-link">Personvernerklæring</a>
                    
                    <div class="checkbox-row">
                        <label class="checkbox-container">
                            <input type="checkbox">
                            <span class="checkmark"></span>
                            <span>Tillat personlig tilpassede anbefalinger</span>
                        </label>
                    </div>
                </div>
            </div>

            <div class="settings-section">
                <h3>Sikkerhet</h3>
                
                <div class="setting-group">
                    <a href="#" class="text-link">Endre passord</a>
                    <a href="#" class="text-link">To-faktor autentisering (under utvikling)</a>
                </div>
            </div>
        `
    };

    // Function to update content
    function updateContent(section) {
        const contentContainer = document.querySelector('.profile-content');
        contentContainer.innerHTML = templates[section];
        
        // Load order history if that section is selected
        if (section === 'Ordrehistorikk') {
            loadOrderHistory();
        }
    }

    // Add click event listeners to navigation items
    document.querySelectorAll('.sidebar-nav a').forEach(link => {
        link.addEventListener('click', (e) => {
            e.preventDefault();
            
            // Remove active class from all links
            document.querySelectorAll('.sidebar-nav a').forEach(l => l.classList.remove('active'));
            
            // Add active class to clicked link
            e.target.classList.add('active');
            
            // Update content based on clicked link
            updateContent(e.target.textContent);
        });
    });

    // Handle edit profile button
    document.addEventListener('click', (e) => {
        if (e.target.classList.contains('edit-profile-btn')) {
            const inputs = document.querySelectorAll('.details-group input');
            inputs.forEach(input => {
                input.readOnly = false;
                input.classList.add('editable');
            });
            e.target.textContent = 'Lagre endringer';
            e.target.classList.add('save-changes');
        } else if (e.target.classList.contains('save-changes')) {
            const inputs = document.querySelectorAll('.details-group input');
            inputs.forEach(input => {
                input.readOnly = true;
                input.classList.remove('editable');
            });
            e.target.textContent = 'Rediger profil';
            e.target.classList.remove('save-changes');
            
            // Here you would typically save the changes to your backend
            // For now, we'll just log the changes
            console.log('Changes saved!');
        }
    });

    const categoryMenuButton = document.querySelector('.category-menu-button');
    const categoryMenu = document.getElementById('categoryMenu');
    let isMenuOpen = false;

    // Toggle category menu
    categoryMenuButton.addEventListener('click', function(e) {
        e.stopPropagation();
        isMenuOpen = !isMenuOpen;
        categoryMenu.style.display = isMenuOpen ? 'block' : 'none';
    });

    // Close menu when clicking outside
    document.addEventListener('click', function(e) {
        if (!categoryMenu.contains(e.target) && !categoryMenuButton.contains(e.target)) {
            isMenuOpen = false;
            categoryMenu.style.display = 'none';
        }
    });

    // Load order history data
    function loadOrderHistory() {
        const currentUser = getCurrentUser();
        const ordersContainer = document.getElementById('ordersContainer');
        const noOrdersMessage = document.querySelector('.no-orders-message');
        
        if (!currentUser) {
            console.error('User not logged in');
            return;
        }
        
        // Get user's orders from localStorage
        const orders = JSON.parse(localStorage.getItem(`orders_${currentUser.id}`)) || [];
        
        // Apply sorting
        const sortSelect = document.getElementById('orderSort');
        if (sortSelect) {
            sortSelect.addEventListener('change', function() {
                sortAndDisplayOrders(orders);
            });
        }
        
        // Initial sort and display
        sortAndDisplayOrders(orders);
        
        // Show/hide no orders message
        if (orders.length === 0) {
            if (noOrdersMessage) noOrdersMessage.style.display = 'block';
        } else {
            if (noOrdersMessage) noOrdersMessage.style.display = 'none';
        }
    }
    
    // Sort and display orders
    function sortAndDisplayOrders(orders) {
        const sortSelect = document.getElementById('orderSort');
        const sortValue = sortSelect ? sortSelect.value : 'date-desc';
        const ordersContainer = document.getElementById('ordersContainer');
        
        // No data to sort
        if (!orders || orders.length === 0 || !ordersContainer) return;
        
        // Clear container except for the no-orders message
        Array.from(ordersContainer.children).forEach(child => {
            if (!child.classList.contains('no-orders-message')) {
                ordersContainer.removeChild(child);
            }
        });
        
        // Sort orders
        const sortedOrders = [...orders].sort((a, b) => {
            switch (sortValue) {
                case 'date-asc':
                    return new Date(a.date) - new Date(b.date);
                case 'date-desc':
                    return new Date(b.date) - new Date(a.date);
                case 'total-asc':
                    return a.total - b.total;
                case 'total-desc':
                    return b.total - a.total;
                default:
                    return new Date(b.date) - new Date(a.date);
            }
        });
        
        // Display orders
        sortedOrders.forEach(order => {
            const orderCard = createOrderCard(order);
            ordersContainer.appendChild(orderCard);
        });
    }
    
    // Create order card element
    function createOrderCard(order) {
        const orderCard = document.createElement('div');
        orderCard.className = 'order-card';
        
        // Format the date
        const orderDate = new Date(order.date);
        const formattedDate = `${orderDate.getDate().toString().padStart(2, '0')}.${(orderDate.getMonth() + 1).toString().padStart(2, '0')}.${orderDate.getFullYear()}`;
        
        // Create status class based on order status
        let statusClass = 'pending';
        switch (order.status.toLowerCase()) {
            case 'levert':
            case 'delivered':
                statusClass = 'delivered';
                break;
            case 'sendt':
            case 'shipped':
                statusClass = 'shipped';
                break;
            case 'kansellert':
            case 'cancelled':
                statusClass = 'cancelled';
                break;
            case 'behandles':
            case 'processing':
                statusClass = 'pending';
                break;
            default:
                statusClass = 'pending';
        }
        
        // Create the order status row
        const statusRow = document.createElement('div');
        statusRow.className = 'order-status-row';
        statusRow.innerHTML = `
            <div class="status-group">
                <span class="status-label">STATUS</span>
                <span class="status ${statusClass}">${order.status}</span>
            </div>
            <div class="date-group">
                <span class="date-label">ORDREDATO</span>
                <span class="date">${formattedDate}</span>
            </div>
            <div class="actions-group">
                <button class="action-btn view-details" data-order-id="${order.id}">Ordredetaljer</button>
                <button class="action-btn view-receipt" data-order-id="${order.id}">Kvittering</button>
            </div>
        `;
        orderCard.appendChild(statusRow);
        
        // Create product items
        if (order.items && order.items.length > 0) {
            order.items.forEach(item => {
                const productElement = document.createElement('div');
                productElement.className = 'order-product';
                productElement.innerHTML = `
                    <img src="${item.image}" alt="${item.name}">
                    <div class="product-info">
                        <h3>${item.name}</h3>
                        <span class="order-number">Ordrenummer ${order.id}</span>
                    </div>
                    <div class="product-price">${formatPrice(item.price * item.quantity)}</div>
                `;
                orderCard.appendChild(productElement);
            });
        }
        
        // Add event listeners to buttons
        setTimeout(() => {
            orderCard.querySelector('.view-details')?.addEventListener('click', () => viewOrderDetails(order));
            orderCard.querySelector('.view-receipt')?.addEventListener('click', () => viewOrderReceipt(order));
        }, 0);
        
        return orderCard;
    }
    
    // View order details
    function viewOrderDetails(order) {
        // Create modal for order details
        const modal = document.createElement('div');
        modal.className = 'order-modal';
        
        // Format date
        const orderDate = new Date(order.date);
        const formattedDate = `${orderDate.getDate().toString().padStart(2, '0')}.${(orderDate.getMonth() + 1).toString().padStart(2, '0')}.${orderDate.getFullYear()}`;
        
        // Create modal content
        modal.innerHTML = `
            <div class="order-modal-content">
                <span class="close-modal">&times;</span>
                <h2>Ordredetaljer</h2>
                <div class="order-info">
                    <div class="order-info-group">
                        <span class="label">Ordrenummer:</span>
                        <span class="value">${order.id}</span>
                    </div>
                    <div class="order-info-group">
                        <span class="label">Dato:</span>
                        <span class="value">${formattedDate}</span>
                    </div>
                    <div class="order-info-group">
                        <span class="label">Status:</span>
                        <span class="value status ${getStatusClass(order.status)}">${order.status}</span>
                    </div>
                </div>
                
                <h3>Ordrelinjer</h3>
                <div class="order-items">
                    ${order.items.map(item => `
                        <div class="modal-order-item">
                            <img src="${item.image}" alt="${item.name}" class="item-image">
                            <div class="item-details">
                                <h4>${item.name}</h4>
                                <div class="item-meta">
                                    <span class="quantity">Antall: ${item.quantity}</span>
                                    <span class="price">${formatPrice(item.price)}</span>
                                </div>
                            </div>
                            <div class="item-total">${formatPrice(item.price * item.quantity)}</div>
                        </div>
                    `).join('')}
                </div>
                
                <div class="order-summary">
                    <div class="summary-line">
                        <span>Delsum:</span>
                        <span>${formatPrice(order.subtotal)}</span>
                    </div>
                    <div class="summary-line">
                        <span>Frakt:</span>
                        <span>${order.deliveryCost === 0 ? 'Gratis' : formatPrice(order.deliveryCost)}</span>
                    </div>
                    <div class="summary-line total">
                        <span>Totalt:</span>
                        <span>${formatPrice(order.total)}</span>
                    </div>
                </div>
                
                <h3>Leveringsinformasjon</h3>
                <div class="delivery-info">
                    <div class="info-group">
                        <span class="label">Navn:</span>
                        <span class="value">${order.customer.firstname} ${order.customer.lastname}</span>
                    </div>
                    <div class="info-group">
                        <span class="label">Adresse:</span>
                        <span class="value">${order.customer.address}</span>
                    </div>
                    <div class="info-group">
                        <span class="label">Postnummer:</span>
                        <span class="value">${order.customer.postal}</span>
                    </div>
                    <div class="info-group">
                        <span class="label">Sted:</span>
                        <span class="value">${order.customer.city}</span>
                    </div>
                    <div class="info-group">
                        <span class="label">Leveringsmetode:</span>
                        <span class="value">${getDeliveryMethodName(order.customer.deliveryMethod)}</span>
                    </div>
                    <div class="info-group">
                        <span class="label">Betalingsmetode:</span>
                        <span class="value">${getPaymentMethodName(order.customer.paymentMethod)}</span>
                    </div>
                </div>
            </div>
        `;
        
        // Add modal to document
        document.body.appendChild(modal);
        
        // Close modal functionality
        const closeButton = modal.querySelector('.close-modal');
        closeButton.onclick = function() {
            document.body.removeChild(modal);
        };
        
        // Close modal when clicking outside
        window.onclick = function(event) {
            if (event.target == modal) {
                document.body.removeChild(modal);
            }
        };
    }
    
    // View order receipt
    function viewOrderReceipt(order) {
        // Open receipt in new window
        const receiptWindow = window.open('', '_blank', 'width=800,height=600');
        if (!receiptWindow) {
            alert('Vennligst tillat popup-vinduer for denne nettsiden.');
            return;
        }
        
        // Format date
        const orderDate = new Date(order.date);
        const formattedDate = `${orderDate.getDate().toString().padStart(2, '0')}.${(orderDate.getMonth() + 1).toString().padStart(2, '0')}.${orderDate.getFullYear()}`;
        
        // Create receipt HTML
        receiptWindow.document.write(`
            <!DOCTYPE html>
            <html>
            <head>
                <title>Kvittering - ${order.id}</title>
                <style>
                    body { font-family: Arial, sans-serif; line-height: 1.6; margin: 0; padding: 20px; }
                    .receipt { max-width: 800px; margin: 0 auto; border: 1px solid #ddd; padding: 20px; }
                    .receipt-header { text-align: center; margin-bottom: 20px; }
                    .receipt-header img { max-width: 200px; }
                    .receipt-header h1 { color: #003D2D; }
                    .receipt-info { display: flex; justify-content: space-between; margin-bottom: 20px; }
                    .receipt-info div { margin-bottom: 10px; }
                    .receipt-info strong { font-weight: bold; }
                    table { width: 100%; border-collapse: collapse; margin-bottom: 20px; }
                    th { text-align: left; padding: 10px; border-bottom: 2px solid #ddd; }
                    td { padding: 10px; border-bottom: 1px solid #ddd; }
                    .quantity { text-align: center; }
                    .price { text-align: right; }
                    .total-row td { font-weight: bold; border-top: 2px solid #ddd; }
                    .footer { margin-top: 40px; text-align: center; font-size: 14px; color: #666; }
                    .print-button { display: block; margin: 20px auto; padding: 10px 20px; background: #FFCD29; border: none; border-radius: 4px; font-weight: bold; cursor: pointer; }
                    @media print {
                        .print-button { display: none; }
                    }
                </style>
            </head>
            <body>
                <div class="receipt">
                    <div class="receipt-header">
                        <img src="../img/neas-logotype-pine-green.svg" alt="Neas Logo">
                        <h1>Kvittering</h1>
                    </div>
                    
                    <div class="receipt-info">
                        <div>
                            <p><strong>Neas AS</strong><br>
                            Industriveien 7<br>
                            6517 Kristiansund<br>
                            Norge</p>
                            <p>Telefon: 71 56 55 25<br>
                            E-post: kundeservice@neas.no</p>
                        </div>
                        
                        <div>
                            <p><strong>Faktura til:</strong><br>
                            ${order.customer.firstname} ${order.customer.lastname}<br>
                            ${order.customer.address}<br>
                            ${order.customer.postal} ${order.customer.city}</p>
                            <p>Ordrenummer: ${order.id}<br>
                            Dato: ${formattedDate}</p>
                        </div>
                    </div>
                    
                    <table>
                        <thead>
                            <tr>
                                <th>Produkt</th>
                                <th class="quantity">Antall</th>
                                <th class="price">Pris</th>
                                <th class="price">Totalt</th>
                            </tr>
                        </thead>
                        <tbody>
                            ${order.items.map(item => `
                                <tr>
                                    <td>${item.name}</td>
                                    <td class="quantity">${item.quantity}</td>
                                    <td class="price">${formatPrice(item.price)}</td>
                                    <td class="price">${formatPrice(item.price * item.quantity)}</td>
                                </tr>
                            `).join('')}
                            <tr>
                                <td colspan="3" class="price">Delsum:</td>
                                <td class="price">${formatPrice(order.subtotal)}</td>
                            </tr>
                            <tr>
                                <td colspan="3" class="price">Frakt (${getDeliveryMethodName(order.customer.deliveryMethod)}):</td>
                                <td class="price">${order.deliveryCost === 0 ? 'Gratis' : formatPrice(order.deliveryCost)}</td>
                            </tr>
                            <tr class="total-row">
                                <td colspan="3" class="price">Totalt (inkl. MVA):</td>
                                <td class="price">${formatPrice(order.total)}</td>
                            </tr>
                        </tbody>
                    </table>
                    
                    <div>
                        <p><strong>Betalingsmetode:</strong> ${getPaymentMethodName(order.customer.paymentMethod)}</p>
                    </div>
                    
                    <div class="footer">
                        <p>Takk for handelen hos Neas!</p>
                        <p>Org. nr: NO 985 991 952 MVA</p>
                    </div>
                    
                    <button class="print-button" onclick="window.print()">Skriv ut kvittering</button>
                </div>
            </body>
            </html>
        `);
        
        receiptWindow.document.close();
    }
    
    // Helper function to format price
    function formatPrice(price) {
        return price.toFixed(2).replace('.', ',') + ' kr';
    }
    
    // Helper function to get status class
    function getStatusClass(status) {
        switch (status.toLowerCase()) {
            case 'levert':
            case 'delivered':
                return 'delivered';
            case 'sendt':
            case 'shipped':
                return 'shipped';
            case 'kansellert':
            case 'cancelled':
                return 'cancelled';
            case 'behandles':
            case 'processing':
                return 'pending';
            default:
                return 'pending';
        }
    }
    
    // Helper function to get delivery method name
    function getDeliveryMethodName(method) {
        switch (method) {
            case 'home': return 'Hjemlevering';
            case 'postnord': return 'PostNord pakkeboks';
            case 'postoffice': return 'Postkontor';
            case 'store': return 'Hent i butikk';
            default: return method;
        }
    }
    
    // Helper function to get payment method name
    function getPaymentMethodName(method) {
        switch (method) {
            case 'visa': return 'Visa';
            case 'mastercard': return 'Mastercard';
            case 'vipps': return 'Vipps';
            case 'googlepay': return 'Google Pay';
            default: return method;
        }
    }
    
    // Get current user
    function getCurrentUser() {
        return JSON.parse(localStorage.getItem('neas_current_user')) || null;
    }
}); 