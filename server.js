const express = require('express');
const sqlite3 = require('sqlite3').verbose();
const bodyParser = require('body-parser');
const path = require('path');

const app = express();

// السطر السحري اللي بخلي الموقع يشتغل أونلاين (يأخذ المنفذ من السيرفر)
const PORT = process.env.PORT || 3000;

const db = new sqlite3.Database('./omar_pc_real.db');

app.use(bodyParser.json());
app.use(express.static('public'));

// تهيئة جداول SQL
db.serialize(() => {
    db.run(`CREATE TABLE IF NOT EXISTS products (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT, price REAL, category TEXT, image TEXT
    )`);
    db.run(`CREATE TABLE IF NOT EXISTS orders (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        customer_name TEXT, phone TEXT, address TEXT, items TEXT, total REAL,
        status TEXT DEFAULT 'جديد', date DATETIME DEFAULT CURRENT_TIMESTAMP
    )`);
});

// APIs المنتجات
app.get('/api/products', (req, res) => {
    db.all("SELECT * FROM products", [], (err, rows) => res.json(rows));
});

app.post('/api/products', (req, res) => {
    const { name, price, category, image } = req.body;
    db.run("INSERT INTO products (name, price, category, image) VALUES (?, ?, ?, ?)", [name, price, category, image], () => res.json({success: true}));
});

app.delete('/api/products/:id', (req, res) => {
    db.run("DELETE FROM products WHERE id = ?", req.params.id, () => res.json({success: true}));
});

// APIs الطلبات
app.post('/api/orders', (req, res) => {
    const { name, phone, address, items, total } = req.body;
    db.run("INSERT INTO orders (customer_name, phone, address, items, total) VALUES (?, ?, ?, ?, ?)", 
    [name, phone, address, JSON.stringify(items), total], () => res.json({success: true}));
});

app.get('/api/orders', (req, res) => {
    db.all("SELECT * FROM orders ORDER BY id DESC", [], (err, rows) => res.json(rows));
});

app.put('/api/orders/:id', (req, res) => {
    db.run("UPDATE orders SET status = ? WHERE id = ?", [req.body.status, req.params.id], () => res.json({success: true}));
});

// تشغيل السيرفر على المنفذ المتغير
app.listen(PORT, () => console.log(`Server is live on port ${PORT}`));