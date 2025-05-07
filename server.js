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

    // Фільтрація по категорії (підтримка пошуку по назві)
    app.get('/api/products', async (req, res) => {
        const { category } = req.query;
        let filter = {};
        try {
            if (category) {
                // Якщо це id (тільки цифри або ObjectId), шукаємо напряму + підкатегорії
                if (/^\d+$/.test(category) || /^[a-f\d]{24}$/i.test(category)) {
                    // Знаходимо всі підкатегорії
                    const cats = await db.collection('categories').find({ $or: [ { id: category }, { parentId: category } ] }).toArray();
                    const ids = [category, ...cats.filter(c => c.id !== category).map(c => c.id)];
                    filter.category = { $in: ids };
                } else {
                    // Шукаємо категорію по назві
                    const cat = await db.collection('categories').findOne({ name: category });
                    if (cat && cat.id) {
                        // Знаходимо всі підкатегорії
                        const cats = await db.collection('categories').find({ $or: [ { id: cat.id }, { parentId: cat.id } ] }).toArray();
                        const ids = [cat.id, ...cats.filter(c => c.id !== cat.id).map(c => c.id)];
                        filter.category = { $in: ids };
                    } else {
                        // Якщо не знайдено — повертаємо порожній масив
                        return res.json([]);
                    }
                }
            }
            const products = await db.collection('products').find(filter).toArray();
            res.json(products);
        } catch (err) {
            res.status(500).json({ error: 'Database error' });
        }
    });

    // Додавання продукту з підтримкою зображення
    app.post('/api/products', upload.array('images'), async (req, res) => {
        // Витягуємо всі поля з тіла запиту
        const {
            name, price, category, brand, description, model,
            stock, sku, features
        } = req.body;
        console.log('POST /api/products req.body:', req.body); // Логування
        let images = [];
        if (req.body.images) {
            try {
                images = JSON.parse(req.body.images);
            } catch {}
        }
        // Якщо завантажено файли через multipart — додаємо їх у images
        if (req.files && req.files.length > 0) {
            images = req.files.map(f => '/uploads/' + f.filename);
        }
        const image = images[0] || '';
        try {
            const result = await db.collection('products').insertOne({
                name, image, images, price, category, brand, description, model,
                stock, sku, features
            });
            res.json({ id: result.insertedId });
        } catch (err) {
            res.status(500).json({ error: err.message });
        }
    });

    // Отримати продукт за id
    app.get('/api/products/:id', async (req, res) => {
        try {
            const { ObjectId } = require('mongodb');
            const product = await db.collection('products').findOne({ _id: new ObjectId(req.params.id) });
            if (!product) return res.status(404).json({ error: 'Not found' });
            res.json(product);
        } catch (err) {
            res.status(500).json({ error: err.message });
        }
    });

    // Оновити продукт за id
    app.put('/api/products/:id', upload.array('images'), async (req, res) => {
        const { ObjectId } = require('mongodb');
        const {
            name, price, category, brand, description, model,
            stock, sku, features, images
        } = req.body;
        console.log('PUT /api/products/:id req.body:', req.body); // Логування
        let imagesArr = [];
        if (images) {
            try {
                imagesArr = JSON.parse(images);
            } catch {}
        }
        if (req.files && req.files.length > 0) {
            imagesArr = req.files.map(f => '/uploads/' + f.filename);
        }
        const updateFields = {
            name, price, category, brand, description, model,
            stock, sku, features
        };
        if (imagesArr.length > 0) {
            updateFields.images = imagesArr;
            updateFields.image = imagesArr[0];
        }
        try {
            const result = await db.collection('products').updateOne(
                { _id: new ObjectId(req.params.id) },
                { $set: updateFields }
            );
            if (result.matchedCount === 0) return res.status(404).json({ error: 'Not found' });
            res.json({ success: true });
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