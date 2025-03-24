# Vipps Login Integration Guide

Dette dokumentet forklarer hvordan du integrerer Vipps-innlogging med din nettside.

## Forutsetninger

For å bruke Vipps-innlogging må du:

1. Ha en Vipps MobilePay-konto for bedrifter
2. Registrere deg som utvikler på [Vipps MobilePay Developer Portal](https://developer.vippsmobilepay.com/)
3. Opprette en applikasjon for Login API og få tildelt klient-ID og klientsekret

## Konfigurasjon

1. Åpne filen `js/vipps-login.js` og oppdater følgende konfigurasjonsverdier:

```javascript
const vippsConfig = {
    clientId: 'YOUR_CLIENT_ID',                           // Erstatt med din klient-ID fra Vipps Developer Portal
    redirectUri: window.location.origin + '/callback.html', // Oppdater hvis nødvendig
    authEndpoint: 'https://api.vipps.no/access-management-1.0/access/oauth2/auth',
    tokenEndpoint: 'https://api.vipps.no/access-management-1.0/access/oauth2/token',
    scope: 'openid email name phoneNumber address',       // Juster omfang etter behov
    responseType: 'code',
    state: generateRandomString(32),
    codeVerifier: generateRandomString(64),
    codeChallenge: null,
    codeChallengeMethod: 'S256'
};
```

2. Sørg for at `redirectUri` peker til riktig callback-URL. Dette må samsvare med redirect URI som er registrert i Vipps Developer Portal.

## Filstruktur

- `index.html` - Hovedinnloggingssiden med Vipps-knapp
- `callback.html` - Håndterer OAuth-omdirigering fra Vipps
- `css/styles.css` - Hovedstilark
- `css/loader.css` - Stilark for lasteindikatoren
- `js/script.js` - Hovedjavascript for innloggingssiden
- `js/vipps-login.js` - Vipps OAuth 2.0-implementering
- `images/` - Mappe med bilder og logoer

## Sikkerhetshensyn

Denne implementeringen bruker følgende sikkerhetstiltak:

1. **PKCE (Proof Key for Code Exchange)** - Beskytter mot authorization code interception-angrep
2. **State-parameter** - Beskytter mot CSRF-angrep (Cross-Site Request Forgery)
3. **Validering av tokens** - Verifiserer ID-tokens før bruk

## Produksjonshensyn

Før du tar i bruk denne løsningen i produksjon, bør du:

1. Implementere sikker lagring av tokens (f.eks. ved bruk av HTTP-only cookies)
2. Legge til feilhåndtering og logging
3. Implementere token-fornyelse når tokens utløper
4. Teste grundig med Vipps testmiljø før overgang til produksjon

## Serverside-implementering

For å fullføre integrasjonen må du implementere en serverside-komponent som:

1. Utveksler autorisasjonskoden med tokens ved å kalle Vipps token-endepunkt
2. Validerer ID-token og henter brukerinformasjon
3. Oppretter en sesjon for brukeren i ditt system

Eksempel på serverside-kode (PHP):

```php
<?php
// Motta autorisasjonskode fra callback
$code = $_GET['code'];
$state = $_GET['state'];

// Valider state-parameter
if ($state !== $_SESSION['vipps_state']) {
    die('Ugyldig state-parameter');
}

// Forbered token-forespørsel
$tokenRequest = [
    'grant_type' => 'authorization_code',
    'client_id' => 'YOUR_CLIENT_ID',
    'client_secret' => 'YOUR_CLIENT_SECRET',
    'code' => $code,
    'redirect_uri' => 'https://your-domain.com/callback.html',
    'code_verifier' => $_SESSION['vipps_code_verifier']
];

// Kall token-endepunkt
$ch = curl_init('https://api.vipps.no/access-management-1.0/access/oauth2/token');
curl_setopt($ch, CURLOPT_RETURNTRANSFER, true);
curl_setopt($ch, CURLOPT_POST, true);
curl_setopt($ch, CURLOPT_POSTFIELDS, http_build_query($tokenRequest));
$response = curl_exec($ch);
curl_close($ch);

$tokens = json_decode($response, true);

// Valider ID-token og opprett brukerøkt
// ...

// Videresend til brukerens dashboard
header('Location: /dashboard');
?>
```

## Testveiledning

For å teste Vipps-innlogging:

1. Konfigurer applikasjonen med test-credentials fra Vipps Developer Portal
2. Bruk Vipps testmiljø (MTL-miljø) for testing
3. Test med forskjellige enheter og nettlesere
4. Verifiser at feilhåndtering fungerer som forventet

## Kontakt og støtte

For spørsmål om Vipps-integrasjon, besøk [Vipps MobilePay Developer Support](https://developer.vippsmobilepay.com/docs/support/).
