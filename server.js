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

// CATEGORY PAGE GENERATION
// This is where server-side logic would be implemented to generate category pages
// when products are added or updated.

// Example implementation (commented out since we're not implementing full functionality):
/*
app.post('/api/products', async (req, res) => {
  try {
    // Add the product to the database
    const result = await db.collection('products').insertOne(req.body);
    
    // Get the category information
    const category = await db.collection('categories').findOne({ id: req.body.category });
    
    if (category) {
      // Generate or update the category page
      await generateCategoryPage(category);
    }
    
    res.status(201).json({ id: result.insertedId, ...req.body });
  } catch (error) {
    console.error('Error creating product:', error);
    res.status(500).json({ error: 'Failed to create product' });
  }
});

app.put('/api/products/:id', async (req, res) => {
  try {
    // Update the product in the database
    await db.collection('products').updateOne(
      { _id: new ObjectId(req.params.id) },
      { $set: req.body }
    );
    
    // Get the category information
    const category = await db.collection('categories').findOne({ id: req.body.category });
    
    if (category) {
      // Generate or update the category page
      await generateCategoryPage(category);
    }
    
    res.status(200).json({ id: req.params.id, ...req.body });
  } catch (error) {
    console.error('Error updating product:', error);
    res.status(500).json({ error: 'Failed to update product' });
  }
});

// Function to generate or update a category page
async function generateCategoryPage(category) {
  const categorySlug = category.name.toLowerCase().replace(/\s+/g, '-');
  const categoryDir = path.join(__dirname, categorySlug);
  
  // Create directory if it doesn't exist
  if (!fs.existsSync(categoryDir)) {
    fs.mkdirSync(categoryDir);
    fs.mkdirSync(path.join(categoryDir, 'js'));
  }
  
  // Copy template files and customize for this category
  const templateIndex = fs.readFileSync(path.join(__dirname, 'templates', 'category-index.html'), 'utf8');
  const templateJS = fs.readFileSync(path.join(__dirname, 'templates', 'category-main.js'), 'utf8');
  const templateCSS = fs.readFileSync(path.join(__dirname, 'templates', 'category-style.css'), 'utf8');
  
  // Replace placeholders in templates
  const customizedIndex = templateIndex
    .replace(/{{CATEGORY_NAME}}/g, category.name)
    .replace(/{{CATEGORY_ID}}/g, category.id)
    .replace(/{{CATEGORY_DESCRIPTION}}/g, category.description || '');
  
  const customizedJS = templateJS
    .replace(/{{CATEGORY_ID}}/g, category.id);
  
  // Write files
  fs.writeFileSync(path.join(categoryDir, 'index.html'), customizedIndex);
  fs.writeFileSync(path.join(categoryDir, 'js', 'main.js'), customizedJS);
  fs.writeFileSync(path.join(categoryDir, 'style.css'), templateCSS);
  
  console.log(`Generated/updated category page for ${category.name}`);
}
*/