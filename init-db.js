const sqlite3 = require('sqlite3').verbose();

const db = new sqlite3.Database('./products.sqlite');

db.serialize(() => {
  db.run(`CREATE TABLE IF NOT EXISTS products (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT,
    image TEXT,
    price TEXT,
    category TEXT
  )`);

  // Додайте тестовий товар (можна додати більше)
  db.run(`INSERT INTO products (name, image, price, category) VALUES (?, ?, ?, ?)`,
    ['iPhone 14', 'img/iphone14.png', '8 990 kr', 'Mobil og smartklokker']);
});

db.close();
console.log('Базу створено та тестовий товар додано!');