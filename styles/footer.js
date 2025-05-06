// Footer Scripts

document.addEventListener('DOMContentLoaded', function() {
    // Footer social media links hover effects
    const socialIcons = document.querySelectorAll('.social-icon');
    
    socialIcons.forEach(icon => {
        icon.addEventListener('mouseover', function() {
            this.style.transform = 'scale(1.1)';
            this.style.transition = 'transform 0.2s ease';
        });
        
        icon.addEventListener('mouseout', function() {
            this.style.transform = 'scale(1)';
        });
    });

    // Footer links hover effects
    const footerLinks = document.querySelectorAll('.footer-column a');
    
    footerLinks.forEach(link => {
        link.addEventListener('mouseover', function() {
            this.style.color = '#ffffff';
            this.style.transition = 'color 0.2s ease';
        });
        
        link.addEventListener('mouseout', function() {
            this.style.color = 'rgba(255, 255, 255, 0.8)';
        });
    });

    // Login button hover effect
    const loginBtn = document.querySelector('.login-btn');
    if (loginBtn) {
        loginBtn.addEventListener('mouseover', function() {
            this.style.backgroundColor = '#f0f0f0';
            this.style.transition = 'background-color 0.2s ease';
        });
        
        loginBtn.addEventListener('mouseout', function() {
            this.style.backgroundColor = '#ffffff';
        });
    }
}); 