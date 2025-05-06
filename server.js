// server.js
const express = require('express');
const cors = require('cors');
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const { connectDB } = require('./db');

const app = express();
app.use(cors());
app.use(express.json());
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));
app.use(express.static(path.join(__dirname)));

// Створюємо папку uploads, якщо її немає
const uploadDir = path.join(__dirname, 'uploads');
if (!fs.existsSync(uploadDir)) {
    fs.mkdirSync(uploadDir);
}

// Налаштування multer для збереження зображень
const storage = multer.diskStorage({
    destination: function (req, file, cb) {
        cb(null, 'uploads/');
    },
    filename: function (req, file, cb) {
        const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
        cb(null, uniqueSuffix + path.extname(file.originalname));
    }
});
const upload = multer({ storage: storage });

let db;
connectDB().then(database => {
    db = database;

    // Фільтрація по категорії
    app.get('/api/products', async (req, res) => {
        const { category } = req.query;
        let filter = {};
        if (category) filter.category = category;
        try {
            const products = await db.collection('products').find(filter).toArray();
            res.json(products);
        } catch (err) {
            res.status(500).json({ error: 'Database error' });
        }
    });

    // Додавання продукту з підтримкою зображення
    app.post('/api/products', upload.single('image'), async (req, res) => {
        const { name, price, category } = req.body;
        let imagePath = '';
        if (req.file) {
            imagePath = '/uploads/' + req.file.filename;
        } else if (req.body.image) {
            imagePath = req.body.image; // якщо передано посилання
        }
        try {
            const result = await db.collection('products').insertOne({ name, image: imagePath, price, category });
            res.json({ id: result.insertedId });
        } catch (err) {
            res.status(500).json({ error: err.message });
        }
    });

    // Запуск сервера тільки після підключення до бази
    const PORT = 3000;
    app.listen(PORT, () => {
        console.log(`Server running on http://localhost:${PORT}`);
    });
});