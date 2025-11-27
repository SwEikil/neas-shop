// server.js
require('dotenv').config();
const express = require('express');
const cors = require('cors');
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const { z } = require('zod');
const { connectDB } = require('./db');

const app = express();
app.use(cors());
app.use(express.json());

const ADMIN_TOKEN = process.env.ADMIN_TOKEN;
const DISABLE_ADMIN = process.env.DISABLE_ADMIN === 'true';
if (!ADMIN_TOKEN && !DISABLE_ADMIN) {
    console.warn('ADMIN_TOKEN is not set. POST/PUT product endpoints will be disabled until it is configured.');
}
if (DISABLE_ADMIN) {
    console.log('Admin access is disabled via DISABLE_ADMIN=true');
}
const STATIC_ALLOWED_DIRS = (process.env.STATIC_ALLOWED_DIRS || 'styles,img,product,pc-datautstyr,mobiler,login-page,cabinet,admin,Handlekurv')
    .split(',')
    .map(dir => dir.trim())
    .filter(Boolean);
const STATIC_ALLOWED_FILES = (process.env.STATIC_ALLOWED_FILES || 'style.css,script.js,compare.css,compare.js,maine.html,auth-local.js')
    .split(',')
    .map(file => file.trim())
    .filter(Boolean);
const MAX_UPLOAD_SIZE = Number(process.env.UPLOAD_MAX_BYTES || 5 * 1024 * 1024); // default 5MB
const ALLOWED_IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'];

app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

STATIC_ALLOWED_DIRS.forEach(dirName => {
    const dirPath = path.join(__dirname, dirName);
    if (fs.existsSync(dirPath)) {
        app.use(`/${dirName}`, express.static(dirPath));
    }
});

STATIC_ALLOWED_FILES.forEach(fileName => {
    const filePath = path.join(__dirname, fileName);
    if (fs.existsSync(filePath)) {
        app.get(`/${fileName}`, (req, res) => {
            // Set correct MIME type for JS files
            if (fileName.endsWith('.js')) {
                res.type('application/javascript');
            }
            res.sendFile(filePath);
        });
    }
});

const mainHtml = path.join(__dirname, 'maine.html');
if (fs.existsSync(mainHtml)) {
    app.get('/', (req, res) => res.sendFile(mainHtml));
}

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
const upload = multer({
    storage,
    limits: {
        fileSize: MAX_UPLOAD_SIZE,
        files: 5
    },
    fileFilter: (req, file, cb) => {
        if (!ALLOWED_IMAGE_TYPES.includes(file.mimetype)) {
            return cb(new Error('Only image uploads are allowed.'));
        }
        cb(null, true);
    }
});

const requireAdmin = (req, res, next) => {
    if (DISABLE_ADMIN) {
        return res.status(403).json({ error: 'Admin operations are disabled.' });
    }
    if (!ADMIN_TOKEN) {
        return res.status(503).json({ error: 'Write operations are disabled. Configure ADMIN_TOKEN.' });
    }
    const token = req.get('x-admin-token');
    if (token !== ADMIN_TOKEN) {
        return res.status(401).json({ error: 'Unauthorized' });
    }
    next();
};

const productSchema = z.object({
    name: z.string().min(1, 'Name is required'),
    price: z.coerce.number().nonnegative(),
    category: z.string().min(1, 'Category is required'),
    brand: z.string().min(1, 'Brand is required'),
    description: z.string().optional(),
    model: z.string().optional(),
    stock: z.coerce.number().int().nonnegative().default(0),
    sku: z.string().optional(),
    features: z.union([
        z.record(z.any()),
        z.array(z.any()),
        z.string()
    ]).optional()
});

const productUpdateSchema = productSchema.partial();

const parseJsonField = (value) => {
    if (typeof value !== 'string') {
        return value;
    }
    try {
        return JSON.parse(value);
    } catch {
        return value;
    }
};

const sanitizeImages = (images = []) => {
    if (!Array.isArray(images)) return [];
    return images
        .map(String)
        .map(img => img.startsWith('/uploads/') ? img : `/uploads/${path.basename(img)}`)
        .filter((img, idx, arr) => arr.indexOf(img) === idx);
};

const buildProductPayload = (schema, body, imagesArr, options = {}) => {
    const { includeEmptyImages = false } = options;
    const normalized = { ...body };
    normalized.features = parseJsonField(normalized.features);
    if (typeof normalized.stock === 'string' && normalized.stock.trim() === '') {
        normalized.stock = undefined;
    }
    if (typeof normalized.price === 'string' && normalized.price.trim() === '') {
        normalized.price = undefined;
    }
    const validation = schema.safeParse(normalized);
    if (!validation.success) {
        return { error: validation.error };
    }
    const item = {
        ...validation.data
    };
    if (imagesArr.length > 0 || includeEmptyImages) {
        item.images = imagesArr;
        item.image = imagesArr[0] || '';
    }
    return { value: item };
};

const handleMulterErrors = (err, req, res, next) => {
    if (err instanceof multer.MulterError || err?.message?.startsWith('Only image')) {
        return res.status(400).json({ error: err.message });
    }
    next(err);
};

let db;
connectDB().then(database => {
    db = database;

    // API endpoint для конфігурації (для клієнтського коду)
    app.get('/api/config', (req, res) => {
        res.json({
            DISABLE_ADMIN: DISABLE_ADMIN
        });
    });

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
    app.post('/api/products', requireAdmin, upload.array('images'), async (req, res) => {
        // Витягуємо всі поля з тіла запиту
        const {
            name, price, category, brand, description, model,
            stock, sku, features
        } = req.body;
        console.log('POST /api/products req.body:', req.body); // Логування
        let images = [];
        if (req.body.images) {
            const parsed = parseJsonField(req.body.images);
            images = Array.isArray(parsed) ? parsed : [];
        }
        if (req.files && req.files.length > 0) {
            images = req.files.map(f => '/uploads/' + f.filename);
        }
        images = sanitizeImages(images);
        const { error, value } = buildProductPayload(productSchema, {
            name, price, category, brand, description, model,
            stock, sku, features
        }, images, { includeEmptyImages: true });
        if (error) {
            return res.status(400).json({ error: error.errors });
        }
        try {
            const result = await db.collection('products').insertOne({
                ...value
            });
            res.json({ id: result.insertedId });
        } catch (err) {
            res.status(500).json({ error: err.message });
        }
    });

    // Отримати продукт за id
    app.get('/api/products/:id', async (req, res) => {
        try {
            // Використовуємо id для SQLite
            const product = await db.collection('products').findOne({ _id: req.params.id });
            if (!product) return res.status(404).json({ error: 'Not found' });
            res.json(product);
        } catch (err) {
            res.status(500).json({ error: err.message });
        }
    });

    // Оновити продукт за id
    app.put('/api/products/:id', requireAdmin, upload.array('images'), async (req, res) => {
        const {
            name, price, category, brand, description, model,
            stock, sku, features, images
        } = req.body;
        console.log('PUT /api/products/:id req.body:', req.body); // Логування
        let imagesArr = [];
        if (images) {
            const parsed = parseJsonField(images);
            imagesArr = Array.isArray(parsed) ? parsed : [];
        }
        if (req.files && req.files.length > 0) {
            imagesArr = req.files.map(f => '/uploads/' + f.filename);
        }
        imagesArr = sanitizeImages(imagesArr);
        const { error, value } = buildProductPayload(productUpdateSchema, {
            name, price, category, brand, description, model,
            stock, sku, features
        }, imagesArr);
        if (error) {
            return res.status(400).json({ error: error.errors });
        }
        const updateFields = Object.fromEntries(Object.entries(value).filter(([, val]) => val !== undefined && val !== null && val !== ''));
        if (Object.keys(updateFields).length === 0) {
            return res.status(400).json({ error: 'No valid fields provided for update' });
        }
        try {
            // Використовуємо id для SQLite
            const result = await db.collection('products').updateOne(
                { _id: req.params.id },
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

app.use(handleMulterErrors);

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