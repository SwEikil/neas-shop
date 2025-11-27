const sqlite3 = require('sqlite3').verbose();
const path = require('path');
const fs = require('fs');
const crypto = require('crypto');

const dbPath = path.join(__dirname, 'products.sqlite');
let db = null;

// Створюємо або відкриваємо базу даних
db = new sqlite3.Database(dbPath);

// Завжди створюємо таблиці, якщо їх немає (навіть якщо база вже існує)
db.serialize(() => {
    db.run(`CREATE TABLE IF NOT EXISTS products (
        _id TEXT PRIMARY KEY,
        name TEXT NOT NULL,
        image TEXT,
        images TEXT,
        price REAL,
        category TEXT,
        brand TEXT,
        description TEXT,
        model TEXT,
        stock INTEGER DEFAULT 0,
        sku TEXT,
        features TEXT
    )`);
    
    db.run(`CREATE TABLE IF NOT EXISTS categories (
        id TEXT PRIMARY KEY,
        name TEXT NOT NULL,
        parentId TEXT,
        description TEXT
    )`);
});

if (!fs.existsSync(dbPath)) {
    console.log('SQLite database created at:', dbPath);
} else {
    console.log('SQLite database opened at:', dbPath);
}

// Обгортка для сумісності з MongoDB API
class SQLiteDB {
    constructor(db) {
        this.db = db;
    }
    
    collection(name) {
        return new SQLiteCollection(this.db, name);
    }
}

class SQLiteCollection {
    constructor(db, collectionName) {
        this.db = db;
        this.name = collectionName;
    }
    
    async findOne(query) {
        return new Promise((resolve, reject) => {
            if (this.name === 'products') {
                let sql = 'SELECT * FROM products WHERE 1=1';
                const params = [];
                
                if (query._id) {
                    sql += ' AND _id = ?';
                    params.push(query._id);
                } else if (query.id) {
                    sql += ' AND _id = ?';
                    params.push(query.id);
                }
                
                this.db.get(sql, params, (err, row) => {
                    if (err) reject(err);
                    else {
                        if (row) {
                            // Парсимо JSON поля
                            if (row.images) {
                                try {
                                    row.images = JSON.parse(row.images);
                                } catch (e) {
                                    row.images = [];
                                }
                            }
                            if (row.features) {
                                try {
                                    row.features = JSON.parse(row.features);
                                } catch (e) {
                                    row.features = {};
                                }
                            }
                        }
                        resolve(row || null);
                    }
                });
            } else if (this.name === 'categories') {
                let sql = 'SELECT * FROM categories WHERE 1=1';
                const params = [];
                
                if (query.id) {
                    sql += ' AND id = ?';
                    params.push(query.id);
                } else if (query.name) {
                    sql += ' AND name = ?';
                    params.push(query.name);
                }
                
                this.db.get(sql, params, (err, row) => {
                    if (err) reject(err);
                    else resolve(row || null);
                });
            } else {
                resolve(null);
            }
        });
    }
    
    async find(query = {}) {
        return new Promise((resolve, reject) => {
            if (this.name === 'products') {
                let sql = 'SELECT * FROM products WHERE 1=1';
                const params = [];
                
                if (query.category) {
                    if (query.category.$in) {
                        const placeholders = query.category.$in.map(() => '?').join(',');
                        sql += ` AND category IN (${placeholders})`;
                        params.push(...query.category.$in);
                    } else {
                        sql += ' AND category = ?';
                        params.push(query.category);
                    }
                }
                
                this.db.all(sql, params, (err, rows) => {
                    if (err) reject(err);
                    else {
                        const result = rows.map(row => {
                            // Парсимо JSON поля
                            if (row.images) {
                                try {
                                    row.images = JSON.parse(row.images);
                                } catch (e) {
                                    row.images = [];
                                }
                            }
                            if (row.features) {
                                try {
                                    row.features = JSON.parse(row.features);
                                } catch (e) {
                                    row.features = {};
                                }
                            }
                            return row;
                        });
                        resolve(result);
                    }
                });
            } else if (this.name === 'categories') {
                let sql = 'SELECT * FROM categories WHERE 1=1';
                const params = [];
                
                if (query.$or) {
                    const conditions = [];
                    query.$or.forEach(condition => {
                        if (condition.id) {
                            conditions.push('id = ?');
                            params.push(condition.id);
                        } else if (condition.parentId) {
                            conditions.push('parentId = ?');
                            params.push(condition.parentId);
                        }
                    });
                    if (conditions.length > 0) {
                        sql += ' AND (' + conditions.join(' OR ') + ')';
                    }
                }
                
                this.db.all(sql, params, (err, rows) => {
                    if (err) reject(err);
                    else resolve(rows || []);
                });
            } else {
                resolve([]);
            }
        });
    }
    
    async insertOne(doc) {
        return new Promise((resolve, reject) => {
            if (this.name === 'products') {
                const _id = doc._id || crypto.randomBytes(12).toString('hex');
                const sql = `INSERT INTO products (_id, name, image, images, price, category, brand, description, model, stock, sku, features)
                    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`;
                
                const params = [
                    _id,
                    doc.name,
                    doc.image || '',
                    JSON.stringify(doc.images || []),
                    doc.price || 0,
                    doc.category || '',
                    doc.brand || '',
                    doc.description || '',
                    doc.model || '',
                    doc.stock || 0,
                    doc.sku || '',
                    JSON.stringify(doc.features || {})
                ];
                
                this.db.run(sql, params, function(err) {
                    if (err) reject(err);
                    else resolve({ insertedId: _id });
                });
            } else {
                reject(new Error(`Insert not implemented for collection: ${this.name}`));
            }
        });
    }
    
    async updateOne(filter, update) {
        return new Promise((resolve, reject) => {
            if (this.name === 'products') {
                const setClause = [];
                const params = [];
                
                Object.keys(update.$set || {}).forEach(key => {
                    if (key === 'images' || key === 'features') {
                        setClause.push(`${key} = ?`);
                        params.push(JSON.stringify(update.$set[key]));
                    } else {
                        setClause.push(`${key} = ?`);
                        params.push(update.$set[key]);
                    }
                });
                
                if (setClause.length === 0) {
                    return resolve({ matchedCount: 0, modifiedCount: 0 });
                }
                
                let sql = `UPDATE products SET ${setClause.join(', ')} WHERE _id = ?`;
                params.push(filter._id);
                
                this.db.run(sql, params, function(err) {
                    if (err) reject(err);
                    else resolve({ matchedCount: this.changes, modifiedCount: this.changes });
                });
            } else {
                reject(new Error(`Update not implemented for collection: ${this.name}`));
            }
        });
    }
    
    toArray() {
        return this.find({});
    }
}

async function connectDB() {
    return new SQLiteDB(db);
}

module.exports = { connectDB, db };

