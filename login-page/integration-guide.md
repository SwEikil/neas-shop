# Instruksjoner for integrering av innloggingsside

Denne veiledningen vil hjelpe deg med å integrere innloggingssiden i ditt eksisterende nettsted.

## Pakkeinnhold

Pakken `login-page.zip` inneholder følgende filer og mapper:

```
login-page/
├── css/
│   └── styles.css
├── js/
│   └── script.js
├── images/
│   └── logo.png
└── index.html
```

## Integreringstrinn

### Alternativ 1: Bruk som separat side

1. Pakk ut arkivet `login-page.zip` i rotkatalogen til nettstedet ditt.
2. Opprett en lenke til innloggingssiden på hovedsiden din:
   ```html
   <a href="/login-page/index.html">Logg inn</a>
   ```

### Alternativ 2: Integrering i eksisterende side

1. Pakk ut arkivet `login-page.zip` i rotkatalogen til nettstedet ditt.
2. Legg til CSS-filen i `<head>` på siden din:
   ```html
   <link rel="stylesheet" href="/login-page/css/styles.css">
   <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.0.0-beta3/css/all.min.css">
   ```
3. Kopier HTML-koden fra `login-page/index.html` (innholdet inni `<div class="container">...</div>`) og lim det inn på ønsket sted på siden din.
4. Legg til JavaScript-filen før den avsluttende `</body>`-taggen:
   ```html
   <script src="/login-page/js/script.js"></script>
   ```

## Oppsett av serversiden

For at innloggingssiden skal fungere fullt ut, må du sette opp serversiden:

### Håndtering av bekreftelseskode

Opprett et API-endepunkt for å sende bekreftelseskode. Eksempel i PHP:

```php
<?php
// send_code.php
header('Content-Type: application/json');

$input = json_decode(file_get_contents('php://input'), true);
$identifier = $input['identifier'] ?? '';

if (empty($identifier)) {
    echo json_encode(['success' => false, 'message' => 'Identifikator ikke angitt']);
    exit;
}

// Generering av tilfeldig 6-sifret kode
$code = sprintf("%06d", mt_rand(1, 999999));

// I en reell applikasjon bør du ha logikk for:
// 1. Lagring av koden i databasen
// 2. Sending av koden via e-post eller SMS

// For demonstrasjon returnerer vi bare et vellykket svar
echo json_encode(['success' => true, 'message' => 'Kode sendt']);
```

### Verifisering av bekreftelseskode

Opprett et API-endepunkt for å verifisere bekreftelseskoden. Eksempel i PHP:

```php
<?php
// verify_code.php
header('Content-Type: application/json');

$input = json_decode(file_get_contents('php://input'), true);
$identifier = $input['identifier'] ?? '';
$code = $input['code'] ?? '';

if (empty($identifier) || empty($code)) {
    echo json_encode(['success' => false, 'message' => 'Identifikator eller kode ikke angitt']);
    exit;
}

// I en reell applikasjon bør du ha logikk for:
// 1. Verifisering av koden i databasen
// 2. Oppretting av en sesjon for brukeren

// For demonstrasjon returnerer vi bare et vellykket svar
echo json_encode(['success' => true, 'message' => 'Innlogging vellykket']);
```

## Modifisering av JavaScript for å jobbe med API

For å koble til API-et ditt, modifiser funksjonene `simulateSendingCode` og `simulateLogin` i filen `script.js`:

```javascript
// Erstatt denne funksjonen
function simulateSendingCode(identifier) {
    // Sender forespørsel til serveren
    fetch('/api/send_code.php', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
        },
        body: JSON.stringify({ identifier: identifier }),
    })
    .then(response => response.json())
    .then(data => {
        if (data.success) {
            console.log('Kode sendt vellykket');
        } else {
            alert('Feil ved sending av kode: ' + data.message);
        }
    })
    .catch(error => {
        console.error('Feil:', error);
        alert('Det oppstod en feil ved sending av kode');
    });
}

// Erstatt denne funksjonen
function simulateLogin(identifier, code) {
    // Sender forespørsel til serveren
    fetch('/api/verify_code.php', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
        },
        body: JSON.stringify({ 
            identifier: identifier,
            code: code 
        }),
    })
    .then(response => response.json())
    .then(data => {
        if (data.success) {
            alert('Innlogging vellykket!');
            // Omdirigering til hovedsiden eller kontrollpanelet
            window.location.href = '/dashboard';
        } else {
            alert('Feil ved innlogging: ' + data.message);
        }
    })
    .catch(error => {
        console.error('Feil:', error);
        alert('Det oppstod en feil ved innlogging');
    });
}
```

## Tilpasning av utseende

Du kan endre farger og stiler på innloggingssiden ved å redigere filen `styles.css`. Hovedfargene du kanskje vil endre er:

- Hovedbakgrunnsfarge: `#0e3b31`
- Knappefarge: `#0e3b31` (primær) og `#ff6b35` (sekundær)
- Tekstfarge: `#333` (primær) og `#777` (sekundær)

## Ytterligere tilpasninger

### Endring av logo

Logoen er allerede implementert som et bilde. Hvis du ønsker å bytte til en annen logo, erstatt bare filen `images/logo.png` med din egen logo.

### Legge til flere innloggingsmetoder

Du kan legge til flere innloggingsmetoder (for eksempel via sosiale medier) ved å legge til tilsvarende knapper i HTML og håndterere i JavaScript.

## Støtte og tilbakemelding

Hvis du har spørsmål eller problemer med integreringen av innloggingssiden, vennligst ta kontakt med oss.
