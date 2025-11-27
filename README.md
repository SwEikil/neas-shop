# Neas Shop

School project for an e-commerce website for **neas as** company.

## About the Project

This website was developed exclusively during programming classes, which were not very frequent. We had a little more than 3 months to develop the project. The project was developed together with a classmate [doc2288](https://github.com/doc2288).

**Important:** This is an educational project intended exclusively for demonstration purposes. All data is stored locally in a SQLite database on the user's computer, so actions cannot affect the repository or the demonstration process for other people.

## Requirements

- Node.js (version 14 or higher)
- npm or yarn

## Installation

1. Clone the repository:
```bash
git clone <repository-url>
cd neas
```

2. Install dependencies:
```bash
npm install
```

3. Create a `.env` file in the project root:
```bash
cp .env.example .env
```

4. Configure the `.env` file:
```env
ADMIN_TOKEN=super-secret-admin-token
STATIC_ALLOWED_DIRS=styles,img,product,pc-datautstyr,mobiler,login-page,cabinet,admin,Handlekurv
STATIC_ALLOWED_FILES=style.css,script.js,compare.css,compare.js,fixed_code.js,maine.html,auth-local.js
UPLOAD_MAX_BYTES=5242880
DISABLE_ADMIN=false
```

**Note:** The project uses a SQLite database (`products.sqlite`), which is created automatically on first run. All data is stored locally on your computer.

## Running

### Start the server:

```bash
npm start
```

or

```bash
node server.js
```

The server will start on `http://localhost:3000`

### Open the website:

After starting the server, open in your browser:
- Main page: `http://localhost:3000/` or `http://localhost:3000/maine.html`

**Important:** Do not open `maine.html` directly through the file system (`file://`), as many features require API requests to the server on `localhost:3000`.

## Project Structure

- `server.js` - Express.js server with API endpoints
- `db.js` - Connection to SQLite database
- `db-sqlite.js` - Wrapper for working with SQLite
- `maine.html` - Main page
- `script.js` - Main JavaScript code
- `compare.js` - Product comparison logic
- `auth-local.js` - Local user authentication
- `uploads/` - Folder for uploaded images (created automatically)
- `product/` - Product pages
- `pc-datautstyr/`, `mobiler/` - Product categories
- `admin/` - Admin panel
- `cabinet/` - User cabinet

## Database

The project uses a SQLite database (`products.sqlite`), which is created automatically on first run. The database contains:
- `products` table - products
- `categories` table - product categories

All data is stored locally on your computer.

## API Endpoints

- `GET /api/products` - Get all products (with optional category filtering)
- `GET /api/products/:id` - Get product by ID
- `POST /api/products` - Add a new product (requires `x-admin-token` header)
- `PUT /api/products/:id` - Update product (requires `x-admin-token` header)
- `GET /api/config` - Get configuration (e.g., `DISABLE_ADMIN`)

## Security

- All sensitive data is stored in the `.env` file (not committed to git)
- POST/PUT operations are protected via `ADMIN_TOKEN`
- File uploads are limited to images only
- Maximum file size: 5MB (configurable via `UPLOAD_MAX_BYTES`)
- Admin panel can be disabled via `DISABLE_ADMIN=true` in `.env`

## Troubleshooting

### Features don't work when opening HTML directly:
- Always run the server via `npm start` or `node server.js`
- Open the website via `http://localhost:3000`, not via `file://`

### "Write operations are disabled" error:
- Configure `ADMIN_TOKEN` in the `.env` file
- Add `x-admin-token` header with the value of `ADMIN_TOKEN` to POST/PUT requests

### Database connection error:
- Make sure you have write permissions in the project directory
- SQLite database (`products.sqlite`) is created automatically on first run

## Development

The project uses:
- Express.js 5.1.0
- SQLite3 5.1.7
- Multer 2.0.2 (for file uploads)
- Zod 3.23.8 (for validation)
- dotenv 16.4.5 (for environment variables)

## Authors

- [sweikil](https://github.com/sweikil)
- [doc2288](https://github.com/doc2288)

## License

ISC

---

# Neas Shop

Шкільний проект інтернет-магазину для компанії **neas as**.

## Про проект

Цей сайт розроблявся виключно на уроках програмування, яких не так вже й багато було. На розробку проекту ми мали трошки більше 3 місяців. Проект розроблявся разом з однокласником [doc2288](https://github.com/doc2288).

**Важливо:** Це навчальний проект, призначений виключно для ознайомлення. Всі дані зберігаються локально в SQLite базі даних на комп'ютері користувача, тому дії не можуть вплинути на репозиторій або на процес ознайомлення іншим людям.

## Вимоги

- Node.js (версія 14 або вище)
- npm або yarn

## Встановлення

1. Клонуйте репозиторій:
```bash
git clone <repository-url>
cd neas
```

2. Встановіть залежності:
```bash
npm install
```

3. Створіть файл `.env` в корені проекту:
```bash
cp .env.example .env
```

4. Налаштуйте `.env` файл:
```env
ADMIN_TOKEN=super-secret-admin-token
STATIC_ALLOWED_DIRS=styles,img,product,pc-datautstyr,mobiler,login-page,cabinet,admin,Handlekurv
STATIC_ALLOWED_FILES=style.css,script.js,compare.css,compare.js,fixed_code.js,maine.html,auth-local.js
UPLOAD_MAX_BYTES=5242880
DISABLE_ADMIN=false
```

**Примітка:** Проект використовує SQLite базу даних (`products.sqlite`), яка створюється автоматично при першому запуску. Всі дані зберігаються локально на вашому комп'ютері.

## Запуск

### Запуск сервера:

```bash
npm start
```

або

```bash
node server.js
```

Сервер запуститься на `http://localhost:3000`

### Відкриття сайту:

Після запуску сервера відкрийте в браузері:
- Головна сторінка: `http://localhost:3000/` або `http://localhost:3000/maine.html`

**Важливо:** Не відкривайте `maine.html` напряму через файлову систему (`file://`), оскільки багато функцій потребують API запитів до сервера на `localhost:3000`.

## Структура проекту

- `server.js` - Express.js сервер з API endpoints
- `db.js` - Підключення до SQLite бази даних
- `db-sqlite.js` - Обгортка для роботи з SQLite
- `maine.html` - Головна сторінка
- `script.js` - Основний JavaScript код
- `compare.js` - Логіка порівняння товарів
- `auth-local.js` - Локальна автентифікація користувачів
- `uploads/` - Папка для завантажених зображень (створюється автоматично)
- `product/` - Сторінки продуктів
- `pc-datautstyr/`, `mobiler/` - Категорії товарів
- `admin/` - Адмін панель
- `cabinet/` - Особистий кабінет

## База даних

Проект використовує SQLite базу даних (`products.sqlite`), яка створюється автоматично при першому запуску. База даних містить:
- Таблицю `products` - товари
- Таблицю `categories` - категорії товарів

Всі дані зберігаються локально на вашому комп'ютері.

## API Endpoints

- `GET /api/products` - Отримати всі продукти (з опціональною фільтрацією по категорії)
- `GET /api/products/:id` - Отримати продукт за ID
- `POST /api/products` - Додати новий продукт (потребує `x-admin-token` header)
- `PUT /api/products/:id` - Оновити продукт (потребує `x-admin-token` header)
- `GET /api/config` - Отримати конфігурацію (наприклад, `DISABLE_ADMIN`)

## Безпека

- Всі конфіденційні дані зберігаються в `.env` файлі (не комітиться в git)
- POST/PUT операції захищені через `ADMIN_TOKEN`
- Завантаження файлів обмежене тільки зображеннями
- Максимальний розмір файлу: 5MB (налаштовується через `UPLOAD_MAX_BYTES`)
- Адмін панель може бути відключена через `DISABLE_ADMIN=true` в `.env`

## Troubleshooting

### Функції не працюють при відкритті HTML напряму:
- Завжди запускайте сервер через `npm start` або `node server.js`
- Відкривайте сайт через `http://localhost:3000`, а не через `file://`

### Помилка "Write operations are disabled":
- Налаштуйте `ADMIN_TOKEN` в `.env` файлі
- Додайте header `x-admin-token` зі значенням `ADMIN_TOKEN` до POST/PUT запитів

### Помилка підключення до бази даних:
- Переконайтеся, що у вас є права на запис у директорії проекту
- SQLite база даних (`products.sqlite`) створюється автоматично при першому запуску

## Розробка

Проект використовує:
- Express.js 5.1.0
- SQLite3 5.1.7
- Multer 2.0.2 (для завантаження файлів)
- Zod 3.23.8 (для валідації)
- dotenv 16.4.5 (для змінних середовища)

## Автори

- [sweikil](https://github.com/sweikil)
- [doc2288](https://github.com/doc2288)

## Ліцензія

ISC
