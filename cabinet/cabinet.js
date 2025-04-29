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
            // Here you would typically handle the logout process
            handleLogout();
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
        // Example API call - replace with your actual API endpoint
        fetch('/api/auth/logout', {
            method: 'POST'
        })
        .then(response => response.json())
        .then(data => {
            // Redirect to login page or home page
            window.location.href = '/login';
        })
        .catch(error => {
            console.error('Error logging out:', error);
        });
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
                    <select>
                        <option>Dato</option>
                        <option>Status</option>
                        <option>Pris</option>
                    </select>
                </div>
            </div>
            <div class="orders-list">
                <div class="order-card">
                    <div class="order-status-row">
                        <div class="status-group">
                            <span class="status-label">STATUS</span>
                            <span class="status delivered">Levert</span>
                        </div>
                        <div class="date-group">
                            <span class="date-label">ORDREDATO</span>
                            <span class="date">12.05.2024</span>
                        </div>
                        <div class="actions-group">
                            <button class="action-btn">Ordredetaljer</button>
                            <button class="action-btn">Kvittering</button>
                        </div>
                    </div>
                    <div class="order-product">
                        <img src="../img/logitech G pro X 2.svg" alt="Logitech G Pro X 2">
                        <div class="product-info">
                            <h3>Logitech G Pro X 2 Lightspeed trådløst gaming headset (sort)</h3>
                            <span class="order-number">Ordrenummer 2254923891</span>
                        </div>
                        <div class="product-price">1995kr</div>
                    </div>
                </div>

                <div class="order-card">
                    <div class="order-status-row">
                        <div class="status-group">
                            <span class="status-label">STATUS</span>
                            <span class="status pending">På veien</span>
                        </div>
                        <div class="date-group">
                            <span class="date-label">ORDREDATO</span>
                            <span class="date">01.03.2025</span>
                        </div>
                        <div class="actions-group">
                            <button class="action-btn">Ordredetaljer</button>
                            <button class="action-btn">Kvittering</button>
                        </div>
                    </div>
                    <div class="order-product">
                        <img src="../img/iFFALCON 55.svg" alt="iFFALCON TV">
                        <div class="product-info">
                            <h3>iFFALCON 55" U64 4K TV (2024)</h3>
                            <span class="order-number">Ordrenummer 2554323130</span>
                        </div>
                        <div class="product-price">7990kr</div>
                    </div>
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
}); 