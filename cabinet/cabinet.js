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
        // Load favorites if that section is selected
        else if (section === 'Favoritter') {
            setTimeout(() => {
                loadFavorites();
            }, 100);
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
            
            // Get the section name from the link text
            const section = e.target.textContent;
            
            // Update content based on clicked link
            updateContent(section);
        });
    });

    // On page load, initialize the active section
    document.addEventListener('DOMContentLoaded', function() {
        // Check if a section is already active
        const activeLink = document.querySelector('.sidebar-nav a.active');
        if (activeLink) {
            // Call updateContent with the active section
            updateContent(activeLink.textContent);
        } else {
            // If no section is active, default to Profildetaljer
            const defaultLink = document.querySelector('.sidebar-nav a');
            if (defaultLink) {
                defaultLink.classList.add('active');
                updateContent('Profildetaljer');
            }
        }
        
        // Initialize synchronization
        syncFavorites();
        
        // Set up periodic synchronization
        setInterval(syncFavorites, 5000); // Every 5 seconds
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

    // Функция для получения корректного URL изображения-заглушки
    function getPlaceholderImage() {
        // Попробуем различные пути к файлу-заглушке
        const placeholders = [
            '../img/placeholder.jpg',
            '../placeholder.jpg',
            '../img/placeholder.png',
            '../placeholder.png',
            '../img/image.avif',
            '../img/mobiltelefon.avif', // Используем изображение мобильного телефона как запасной вариант
            '../img/system-administrator.png' // Используем любое небольшое изображение как запасной вариант
        ];
        
        // Используем первое доступное изображение-заглушку
        for (const placeholder of placeholders) {
            // Т.к. невозможно проверить существование файла на клиенте без запроса,
            // мы выбираем первое значение из списка
            return placeholder;
        }
        
        // Если ничего не нашли, используем первую заглушку
        return '../img/placeholder.jpg';
    }
    
    // Переменная с URL изображения-заглушки
    const PLACEHOLDER_IMAGE = getPlaceholderImage();

    // Function to load favorites
    function loadFavorites() {
        const favoritesGrid = document.querySelector('.favorites-grid');
        const selectAllBtn = document.querySelector('.select-all');
        const deleteAllBtn = document.querySelector('.delete-all');
        
        if (!favoritesGrid) {
            console.error('Не найдена сетка для отображения избранного (.favorites-grid)');
            return;
        }
        
        // Clear any existing content
        favoritesGrid.innerHTML = '';
        
        // Load product image data from localStorage
        let productImages = {};
        try {
            const savedProductImages = localStorage.getItem('neas_product_images');
            if (savedProductImages) {
                productImages = JSON.parse(savedProductImages);
                console.log('Loaded saved product images:', Object.keys(productImages).length);
            }
        } catch (e) {
            console.error('Error loading saved product images:', e);
        }
        
        // Load product data from localStorage
        let products = [];
        try {
            // First try to load from neas_favorites_data which has detailed info
            const favoritesData = localStorage.getItem('neas_favorites_data');
            if (favoritesData) {
                const parsedData = JSON.parse(favoritesData);
                if (Array.isArray(parsedData) && parsedData.length > 0) {
                    products = parsedData;
                    console.log('Loaded products from neas_favorites_data:', products.length);
                }
            }
            
            // If that fails, try to load from neas_products
            if (products.length === 0) {
                const productsData = localStorage.getItem('neas_products');
                if (productsData) {
                    const parsedProducts = JSON.parse(productsData);
                    if (Array.isArray(parsedProducts) && parsedProducts.length > 0) {
                        products = parsedProducts;
                        console.log('Loaded products from neas_products:', products.length);
                    }
                }
            }
        } catch (error) {
            console.error('Error loading products:', error);
            products = [];
        }
        
        // Get favorites from localStorage
        let favorites = [];
        try {
            // Get user ID
            const currentUser = getCurrentUser();
            const userId = currentUser ? currentUser.id || currentUser.email : 'guest';
            
            // Try both storage formats for compatibility
            let cabinetFavorites = JSON.parse(localStorage.getItem(`favorites_${userId}`) || '[]');
            let mainSiteFavorites = JSON.parse(localStorage.getItem('neas_favorites') || '[]');
            
            // Combine and remove duplicates
            favorites = [...new Set([...cabinetFavorites, ...mainSiteFavorites])];
            console.log('Loaded favorites:', favorites);
        } catch (error) {
            console.error('Error loading favorites:', error);
            favorites = [];
        }
        
        // If no favorites, show empty state
        if (favorites.length === 0) {
            favoritesGrid.innerHTML = `
                <div class="no-favorites">
                    <p>Du har ingen favoritter ennå.</p>
                    <a href="../maine.html" class="shop-now-btn">Utforsk produkter</a>
                </div>
            `;
            
            // Disable action buttons
            if (selectAllBtn) selectAllBtn.disabled = true;
            if (deleteAllBtn) deleteAllBtn.disabled = true;
            return;
        }
        
        // Enable action buttons
        if (selectAllBtn) selectAllBtn.disabled = false;
        if (deleteAllBtn) deleteAllBtn.disabled = false;
        
        // Track new product data to save back
        let productDataArray = [];
        
        // Create favorite cards
        favorites.forEach(favoriteId => {
            // Find product in loaded list
            const product = products.find(p => p.id === favoriteId || p._id === favoriteId);
            
            // Create product card
            const productCard = document.createElement('div');
            productCard.className = 'product-card';
            productCard.dataset.productId = favoriteId;
            
            // If we found the product
            if (product) {
                console.log(`Creating card for product ${product.name || favoriteId}`);
                
                // Add to product data array
                productDataArray.push(product);
                
                // Find the best image to use
                let productImage = PLACEHOLDER_IMAGE;
                
                // First check if we have a saved image for this product
                if (productImages[favoriteId]) {
                    productImage = productImages[favoriteId];
                    console.log(`Using saved image for product ${favoriteId}`);
                }
                // Then check if product has images array
                else if (product.images && product.images.length > 0) {
                    // Make sure it's not a heart/favorite icon
                    const imgPath = product.images[0];
                    if (!imgPath.includes('heart') && 
                        !imgPath.includes('favorite') && 
                        !imgPath.includes('scales')) {
                        productImage = imgPath;
                        
                        // Save this image for future use
                        productImages[favoriteId] = productImage;
                    }
                }
                // Then check if product has a single image property
                else if (product.image) {
                    // Make sure it's not a heart/favorite icon
                    const imgPath = product.image;
                    if (!imgPath.includes('heart') && 
                        !imgPath.includes('favorite') && 
                        !imgPath.includes('scales')) {
                        productImage = imgPath;
                        
                        // Save this image for future use
                        productImages[favoriteId] = productImage;
                    }
                }
                
                // Create card HTML
                productCard.innerHTML = `
                    <div class="card-actions">
                        <button class="remove-btn" title="Fjern fra favoritter">
                            <img src="../img/Trash 2.svg" alt="Slett">
                        </button>
                        <button class="select-btn" data-selected="false">
                            <img src="../img/Square.svg" alt="Velg">
                        </button>
                    </div>
                    <div class="product-image-container" style="background-color: #f8f8f8; border-radius: 6px;">
                        <img src="${productImage}" alt="${product.name || 'Produkt'}" class="product-image">
                    </div>
                    <h3>${product.name || `Produkt ID: ${favoriteId}`}</h3>
                    <div class="rating" data-rating="${product.rating || 4}">
                        <span class="star" data-value="1">☆</span>
                        <span class="star" data-value="2">☆</span>
                        <span class="star" data-value="3">☆</span>
                        <span class="star" data-value="4">☆</span>
                        <span class="star" data-value="5">☆</span>
                        <span class="count">(${product.reviews || 89})</span>
                    </div>
                    <div class="product-description">Short description</div>
                    <div class="price-row">
                        <span class="price">${product.price ? `${product.price} kr` : '4 990 kr'}</span>
                        <button class="add-to-cart" title="Legg i handlekurv">
                            <img src="../img/shopping-trolley-grean.svg" alt="Handlekurv">
                        </button>
                    </div>
                `;
            } else {
                // Create placeholder product card if product not found
                console.warn(`Product with ID ${favoriteId} not found, creating placeholder`);
                
                // Try to find information from product cards in DOM
                const mainPageProduct = document.querySelector(`.product-card[data-product-id="${favoriteId}"]`);
                let productName = `Produkt ID: ${favoriteId}`;
                let productImage = PLACEHOLDER_IMAGE;
                let productPrice = 'Pris ikke tilgjengelig';
                
                // Check if we have a saved image
                if (productImages[favoriteId]) {
                    productImage = productImages[favoriteId];
                    console.log(`Using saved image for placeholder product ${favoriteId}`);
                }
                // Try to get info from DOM
                else if (mainPageProduct) {
                    // Get product name
                    const nameElement = mainPageProduct.querySelector('h3');
                    if (nameElement) productName = nameElement.textContent;
                    
                    // Find appropriate product image
                    const allImages = mainPageProduct.querySelectorAll('img');
                    for (const img of allImages) {
                        // Make sure it's not a button image or icon
                        if (!img.closest('button') && 
                            !img.closest('.product-actions') && 
                            !img.src.includes('heart') && 
                            !img.src.includes('favorite') && 
                            !img.src.includes('scales')) {
                            productImage = img.src;
                            console.log(`Found image for placeholder product: ${productImage}`);
                            
                            // Save for future use
                            productImages[favoriteId] = productImage;
                            break;
                        }
                    }
                    
                    // Get price
                    const priceElement = mainPageProduct.querySelector('.price');
                    if (priceElement) productPrice = priceElement.textContent;
                }
                
                // Save product data for future use
                const productData = {
                    id: favoriteId,
                    name: productName,
                    image: productImage,
                    price: productPrice.replace(/[^0-9,.]/g, '') || '0'
                };
                productDataArray.push(productData);
                
                // Create card HTML
                productCard.innerHTML = `
                    <div class="card-actions">
                        <button class="remove-btn" title="Fjern fra favoritter">
                            <img src="../img/Trash 2.svg" alt="Slett">
                        </button>
                        <button class="select-btn" data-selected="false">
                            <img src="../img/Square.svg" alt="Velg">
                        </button>
                    </div>
                    <div class="product-image-container" style="background-color: #f8f8f8; border-radius: 6px;">
                        <img src="${productImage}" alt="${productName}" class="product-image">
                    </div>
                    <h3>${productName}</h3>
                    <div class="rating" data-rating="${product.rating || 4}">
                        <span class="star" data-value="1">☆</span>
                        <span class="star" data-value="2">☆</span>
                        <span class="star" data-value="3">☆</span>
                        <span class="star" data-value="4">☆</span>
                        <span class="star" data-value="5">☆</span>
                        <span class="count">(${product.reviews || 89})</span>
                    </div>
                    <div class="product-description">Short description</div>
                    <div class="price-row">
                        <span class="price">${productPrice}</span>
                        <button class="add-to-cart" title="Legg i handlekurv">
                            <img src="../img/shopping-trolley-grean.svg" alt="Handlekurv">
                        </button>
                    </div>
                `;
            }
            
            favoritesGrid.appendChild(productCard);
        });
        
        // Save updated product images
        try {
            localStorage.setItem('neas_product_images', JSON.stringify(productImages));
            console.log('Saved product images to localStorage');
        } catch (e) {
            console.error('Error saving product images:', e);
        }
        
        // Save updated product data
        if (productDataArray.length > 0) {
            try {
                localStorage.setItem('neas_favorites_data', JSON.stringify(productDataArray));
                console.log('Saved product data to localStorage:', productDataArray.length);
            } catch (error) {
                console.error('Error saving product data:', error);
            }
        }
        
        // Initialize ratings display
        initializeRatings();
        
        // Initialize event listeners for favorite cards
        initializeFavoritesActions();
        
        // Update select all button state
        updateSelectAllButton();
    }

    // Function to initialize ratings display
    function initializeRatings() {
        document.querySelectorAll('.rating').forEach(rating => {
            const ratingValue = parseInt(rating.getAttribute('data-rating'));
            const stars = rating.querySelectorAll('.star');
            
            // Update stars based on rating value
            stars.forEach((star, index) => {
                if (index < ratingValue) {
                    star.textContent = '★';
                } else {
                    star.textContent = '☆';
                }
            });
        });
    }

    // Function to update the select all button
    function updateSelectAllButton() {
        const selectAllBtn = document.querySelector('.select-all');
        if (!selectAllBtn) return;
        
        const selectBtns = document.querySelectorAll('.select-btn');
        if (selectBtns.length === 0) {
            // If no products, disable the button
            selectAllBtn.disabled = true;
            return;
        }
        
        // Enable the button
        selectAllBtn.disabled = false;
        
        // Check if all cards are selected
        const allSelected = Array.from(selectBtns).every(btn => btn.dataset.selected === 'true');
        
        // Update button image
        selectAllBtn.querySelector('img').src = allSelected ? '../img/Check square.svg' : '../img/Square.svg';
    }

    // Function to check if favorites is empty and show appropriate message
    function checkEmptyState() {
        const favoritesGrid = document.querySelector('.favorites-grid');
        if (!favoritesGrid) return;
        
        if (favoritesGrid.querySelectorAll('.product-card').length === 0) {
            // Empty state
            favoritesGrid.innerHTML = `
                <div class="no-favorites">
                    <p>Du har ingen favoritter ennå.</p>
                    <a href="../maine.html" class="shop-now-btn">Utforsk produkter</a>
                </div>
            `;
            
            // Disable action buttons
            const selectAllBtn = document.querySelector('.select-all');
            const deleteAllBtn = document.querySelector('.delete-all');
            if (selectAllBtn) selectAllBtn.disabled = true;
            if (deleteAllBtn) deleteAllBtn.disabled = true;
        }
    }

    // Function to remove a product from favorites
    function removeFromFavorites(productId) {
        try {
            console.log('Удаление из избранного, ID:', productId);
            
            // Save to both storage formats for consistency
            const currentUser = getCurrentUser();
            const userId = currentUser ? currentUser.id || currentUser.email : 'guest';
            
            // Update cabinet format
            let favorites = JSON.parse(localStorage.getItem(`favorites_${userId}`) || '[]');
            favorites = favorites.filter(id => id !== productId);
            localStorage.setItem(`favorites_${userId}`, JSON.stringify(favorites));
            console.log('Обновлен список избранного в cabinet:', favorites);
            
            // Update main site format
            let mainSiteFavorites = JSON.parse(localStorage.getItem('neas_favorites') || '[]');
            mainSiteFavorites = mainSiteFavorites.filter(id => id !== productId);
            localStorage.setItem('neas_favorites', JSON.stringify(mainSiteFavorites));
            console.log('Обновлен список избранного neas_favorites:', mainSiteFavorites);
            
            // Update any product cards on page with the matching ID
            document.querySelectorAll(`.product-card[data-product-id="${productId}"]`).forEach(card => {
                card.classList.remove('in-favorites');
                const heartIcon = card.querySelector('.favorite-btn img');
                if (heartIcon) {
                    heartIcon.src = '../img/favorite.svg';
                }
            });
        } catch (error) {
            console.error('Error removing from favorites:', error);
        }
    }

    // Function to add a product to favorites (if needed)
    function addToFavorites(productId) {
        try {
            console.log('Добавление в избранное, ID:', productId);
            
            const currentUser = getCurrentUser();
            const userId = currentUser ? currentUser.id || currentUser.email : 'guest';
            
            // Update cabinet format
            let favorites = JSON.parse(localStorage.getItem(`favorites_${userId}`) || '[]');
            if (!favorites.includes(productId)) {
                favorites.push(productId);
                localStorage.setItem(`favorites_${userId}`, JSON.stringify(favorites));
                console.log('Добавлено в избранное (cabinet):', favorites);
            }
            
            // Update main site format
            let mainSiteFavorites = JSON.parse(localStorage.getItem('neas_favorites') || '[]');
            if (!mainSiteFavorites.includes(productId)) {
                mainSiteFavorites.push(productId);
                localStorage.setItem('neas_favorites', JSON.stringify(mainSiteFavorites));
                console.log('Добавлено в избранное (neas_favorites):', mainSiteFavorites);
            }
            
            // Update any product cards on page with the matching ID
            document.querySelectorAll(`.product-card[data-product-id="${productId}"]`).forEach(card => {
                card.classList.add('in-favorites');
                const heartIcon = card.querySelector('.favorite-btn img');
                if (heartIcon) {
                    heartIcon.src = '../img/fill-heart.svg';
                }
            });
            
            return true;
        } catch (error) {
            console.error('Error adding to favorites:', error);
            return false;
        }
    }

    // Function to add a product to cart
    function addToCart(product) {
        try {
            const currentUser = getCurrentUser();
            const userId = currentUser ? currentUser.id || currentUser.email : 'guest';
            let cart = JSON.parse(localStorage.getItem(`cart_${userId}`) || '[]');
            
            // Check if product is already in cart
            const existingItem = cart.find(item => (item.id === product.id || item._id === product._id));
            
            if (existingItem) {
                existingItem.quantity = (existingItem.quantity || 1) + 1;
            } else {
                cart.push({
                    id: product.id || product._id,
                    name: product.name,
                    price: product.price,
                    image: (product.images && product.images.length > 0) ? product.images[0] : (product.image || PLACEHOLDER_IMAGE),
                    quantity: 1
                });
            }
            
            localStorage.setItem(`cart_${userId}`, JSON.stringify(cart));
            
            // Show success message
            alert('Produkt lagt i handlekurven');
        } catch (error) {
            console.error('Error adding to cart:', error);
            alert('Det oppstod en feil ved tillegging av produktet i handlekurven');
        }
    }

    // Add an initialization function to ensure event listeners are properly set up
    function initializeFavoritesActions() {
        // Select all button functionality
        const selectAllBtn = document.querySelector('.select-all');
        if (selectAllBtn) {
            selectAllBtn.addEventListener('click', function() {
                const selectBtns = document.querySelectorAll('.select-btn');
                if (selectBtns.length === 0) return;
                
                // Check if all products are currently selected
                const allSelected = Array.from(selectBtns).every(btn => btn.dataset.selected === 'true');
                
                // Toggle all
                selectBtns.forEach(btn => {
                    btn.dataset.selected = allSelected ? 'false' : 'true';
                    btn.querySelector('img').src = allSelected ? '../img/Square.svg' : '../img/Check square.svg';
                });
                
                // Update select all button
                updateSelectAllButton();
            });
        }
        
        // Delete all button functionality
        const deleteAllBtn = document.querySelector('.delete-all');
        if (deleteAllBtn) {
            deleteAllBtn.addEventListener('click', function() {
                // First check if there are any selected products
                const selectedCards = document.querySelectorAll('.select-btn[data-selected="true"]');
                
                if (selectedCards.length === 0) {
                    // If none selected, ask for confirmation to delete all
                    if (confirm('Ingen produkter er valgt. Vil du slette alle produkter fra favoritter?')) {
                        // Delete all products from favorites
                        const allCards = document.querySelectorAll('.product-card');
                        allCards.forEach(card => {
                            const productId = card.dataset.productId;
                            removeFromFavorites(productId);
                            card.remove();
                        });
                        
                        // Show empty state
                        checkEmptyState();
                    }
                } else {
                    // If some are selected, delete only those
                    if (confirm(`Er du sikker på at du vil fjerne ${selectedCards.length} produkter fra favoritter?`)) {
                        selectedCards.forEach(btn => {
                            const card = btn.closest('.product-card');
                            const productId = card.dataset.productId;
                            
                            // Remove from favorites in localStorage
                            removeFromFavorites(productId);
                            
                            // Remove the card
                            card.remove();
                        });
                        
                        // Check if there are any favorites left
                        checkEmptyState();
                    }
                }
            });
        }
        
        // Set up delegated event listener for the favorites grid
        const favoritesGrid = document.querySelector('.favorites-grid');
        if (favoritesGrid) {
            favoritesGrid.addEventListener('click', function(e) {
                // Handle select button clicks
                if (e.target.closest('.select-btn')) {
                    const btn = e.target.closest('.select-btn');
                    const isSelected = btn.dataset.selected === 'true';
                    btn.dataset.selected = isSelected ? 'false' : 'true';
                    btn.querySelector('img').src = isSelected ? '../img/Square.svg' : '../img/Check square.svg';
                    updateSelectAllButton();
                    return;
                }
                
                // Handle remove button clicks
                if (e.target.closest('.remove-btn')) {
                    const btn = e.target.closest('.remove-btn');
                    const card = btn.closest('.product-card');
                    const productId = card.dataset.productId;
                    
                    // Confirm removal
                    if (confirm('Er du sikker på at du vil fjerne dette produktet fra favoritter?')) {
                        // Remove from favorites in localStorage
                        removeFromFavorites(productId);
                        
                        // Remove the card
                        card.remove();
                        
                        // Check if any favorites are left
                        checkEmptyState();
                        updateSelectAllButton();
                    }
                    return;
                }
                
                // Handle add to cart button clicks
                if (e.target.closest('.add-to-cart')) {
                    const btn = e.target.closest('.add-to-cart');
                    const card = btn.closest('.product-card');
                    const productId = card.dataset.productId;
                    
                    // Load all products
                    let products = [];
                    try {
                        // Try different storage locations
                        const favoritesData = JSON.parse(localStorage.getItem('neas_favorites_data') || '[]');
                        const allProducts = JSON.parse(localStorage.getItem('neas_products') || '[]');
                        
                        // Merge products, prioritizing favorites data
                        products = [...allProducts];
                        
                        // Add any products from favorites not in main product list
                        favoritesData.forEach(favProduct => {
                            if (!products.find(p => p.id === favProduct.id || p._id === favProduct.id)) {
                                products.push(favProduct);
                            }
                        });
                    } catch (e) {
                        console.error('Error loading products for cart:', e);
                    }
                    
                    // Find the product
                    const product = products.find(p => p.id === productId || p._id === productId);
                    
                    if (product) {
                        // Add to cart
                        addToCart(product);
                        
                        // Show feedback
                        const originalSrc = btn.querySelector('img').src;
                        btn.querySelector('img').src = '../img/check.svg';
                        btn.disabled = true;
                        
                        setTimeout(() => {
                            btn.querySelector('img').src = originalSrc;
                            btn.disabled = false;
                        }, 2000);
                    } else {
                        // Create a simple product from the card data
                        const productName = card.querySelector('h3')?.textContent || `Produkt ID: ${productId}`;
                        const productPrice = card.querySelector('.price')?.textContent.replace(/[^0-9,.]/g, '') || '0';
                        const productImage = card.querySelector('.product-image')?.src || PLACEHOLDER_IMAGE;
                        
                        const simpleProduct = {
                            id: productId,
                            name: productName,
                            price: productPrice,
                            image: productImage
                        };
                        
                        // Add to cart
                        addToCart(simpleProduct);
                        
                        // Show feedback
                        const originalSrc = btn.querySelector('img').src;
                        btn.querySelector('img').src = '../img/check.svg';
                        btn.disabled = true;
                        
                        setTimeout(() => {
                            btn.querySelector('img').src = originalSrc;
                            btn.disabled = false;
                        }, 2000);
                    }
                    
                    return;
                }
            });
        }
    }

    // Function to synchronize favorites between main site and cabinet
    function syncFavorites() {
        try {
            // Get current user
            const currentUser = getCurrentUser();
            const userId = currentUser ? currentUser.id || currentUser.email : 'guest';
            
            // Get favorites from cabinet
            let cabinetFavorites = JSON.parse(localStorage.getItem(`favorites_${userId}`) || '[]');
            
            // Get favorites from main site
            let mainSiteFavorites = JSON.parse(localStorage.getItem('neas_favorites') || '[]');
            
            // Combine both sources, removing duplicates
            let combinedFavorites = [...new Set([...cabinetFavorites, ...mainSiteFavorites])];
            
            // Save back the combined list to both storage formats for consistency
            localStorage.setItem(`favorites_${userId}`, JSON.stringify(combinedFavorites));
            localStorage.setItem('neas_favorites', JSON.stringify(combinedFavorites));
            
            console.log('Synchronized favorites:', combinedFavorites);
            
            // Check if Favorites tab is currently active
            const activeSection = document.querySelector('.sidebar-nav a.active');
            if (activeSection && activeSection.textContent === 'Favoritter') {
                // Update the displayed favorites
                loadFavorites();
            }
        } catch (error) {
            console.error('Error synchronizing favorites:', error);
        }
    }
}); 