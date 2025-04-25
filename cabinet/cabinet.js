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
}); 