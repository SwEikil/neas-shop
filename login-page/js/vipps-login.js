/**
 * Vipps Login Integration
 * Based on OAuth 2.0 and OpenID Connect standards
 */

// Vipps OAuth Configuration
const vippsConfig = {
    // These values should be replaced with actual credentials from Vipps Developer Portal
    clientId: 'YOUR_CLIENT_ID',
    redirectUri: window.location.origin + '/callback.html',
    authEndpoint: 'https://api.vipps.no/access-management-1.0/access/oauth2/auth',
    tokenEndpoint: 'https://api.vipps.no/access-management-1.0/access/oauth2/token',
    scope: 'openid email name phoneNumber address',
    responseType: 'code',
    state: generateRandomString(32),
    codeVerifier: generateRandomString(64),
    codeChallenge: null,
    codeChallengeMethod: 'S256'
};

// DOM Elements
const vippsLoginBtn = document.getElementById('vipps-login-btn');
const vippsLoginBtnMobile = document.getElementById('vipps-login-btn-mobile');

/**
 * Initialize Vipps Login
 */
function initVippsLogin() {
    // Generate and store PKCE code challenge
    generateCodeChallenge(vippsConfig.codeVerifier)
        .then(codeChallenge => {
            vippsConfig.codeChallenge = codeChallenge;
            
            // Store state and code verifier in session storage for validation later
            sessionStorage.setItem('vipps_state', vippsConfig.state);
            sessionStorage.setItem('vipps_code_verifier', vippsConfig.codeVerifier);
            
            // Add event listeners to Vipps login buttons
            if (vippsLoginBtn) {
                vippsLoginBtn.addEventListener('click', handleVippsLogin);
            }
            
            if (vippsLoginBtnMobile) {
                vippsLoginBtnMobile.addEventListener('click', handleVippsLogin);
            }
        });
}

/**
 * Handle Vipps Login button click
 * @param {Event} e - Click event
 */
function handleVippsLogin(e) {
    e.preventDefault();
    
    // Build authorization URL
    const authUrl = buildAuthorizationUrl();
    
    // Redirect to Vipps authorization endpoint
    window.location.href = authUrl;
}

/**
 * Build the authorization URL for Vipps OAuth
 * @returns {string} The complete authorization URL
 */
function buildAuthorizationUrl() {
    const params = new URLSearchParams({
        client_id: vippsConfig.clientId,
        redirect_uri: vippsConfig.redirectUri,
        response_type: vippsConfig.responseType,
        scope: vippsConfig.scope,
        state: vippsConfig.state,
        code_challenge: vippsConfig.codeChallenge,
        code_challenge_method: vippsConfig.codeChallengeMethod
    });
    
    return `${vippsConfig.authEndpoint}?${params.toString()}`;
}

/**
 * Generate a random string for state and code verifier
 * @param {number} length - Length of the random string
 * @returns {string} Random string
 */
function generateRandomString(length) {
    const possible = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-._~';
    let text = '';
    
    for (let i = 0; i < length; i++) {
        text += possible.charAt(Math.floor(Math.random() * possible.length));
    }
    
    return text;
}

/**
 * Generate code challenge from code verifier using SHA-256
 * @param {string} codeVerifier - The code verifier
 * @returns {Promise<string>} The code challenge
 */
async function generateCodeChallenge(codeVerifier) {
    // Convert code verifier to Uint8Array
    const encoder = new TextEncoder();
    const data = encoder.encode(codeVerifier);
    
    // Hash the code verifier with SHA-256
    const digest = await window.crypto.subtle.digest('SHA-256', data);
    
    // Convert digest to base64url encoding
    return base64UrlEncode(digest);
}

/**
 * Base64Url encode an ArrayBuffer
 * @param {ArrayBuffer} buffer - The buffer to encode
 * @returns {string} Base64Url encoded string
 */
function base64UrlEncode(buffer) {
    // Convert ArrayBuffer to Base64
    const base64 = btoa(String.fromCharCode(...new Uint8Array(buffer)));
    
    // Convert Base64 to Base64Url
    return base64
        .replace(/\+/g, '-')
        .replace(/\//g, '_')
        .replace(/=+$/, '');
}

// Initialize Vipps Login when DOM is loaded
document.addEventListener('DOMContentLoaded', initVippsLogin);
