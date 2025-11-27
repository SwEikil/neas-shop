require('dotenv').config();
const { connectDB: connectSQLite } = require('./db-sqlite');

async function connectDB() {
    console.log("Using SQLite database (products.sqlite)");
    return await connectSQLite();
}

module.exports = { connectDB };