const express = require('express');
const cors = require('cors');
const sqlite3 = require('sqlite3').verbose();
const path = require('path');
const multer = require('multer');
const fs = require('fs');

const app = express();
const PORT = 3000;

// Проверяем существование папки images
const imagesDir = path.join(__dirname, '..', 'images');
if (!fs.existsSync(imagesDir)) {
    fs.mkdirSync(imagesDir, { recursive: true });
}

// Настройка multer для загрузки файлов
const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, imagesDir);
    },
    filename: (req, file, cb) => {
        cb(null, Date.now() + '-' + file.originalname);
    }
});

const upload = multer({ storage });

app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, '..')));
app.use('/images', express.static(path.join(__dirname, '..', 'images')));

// Инициализация базы данных
const db = new sqlite3.Database('bar.db');

// Создание таблиц
db.serialize(() => {
    db.run(`CREATE TABLE IF NOT EXISTS dishes (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT NOT NULL,
        description TEXT,
        price INTEGER NOT NULL,
        category TEXT NOT NULL
    )`);

    db.run(`CREATE TABLE IF NOT EXISTS users (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        username TEXT UNIQUE NOT NULL,
        password TEXT NOT NULL,
        role TEXT DEFAULT 'guest'
    )`);

    db.run(`CREATE TABLE IF NOT EXISTS reservations (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        user_id INTEGER,
        name TEXT NOT NULL,
        phone TEXT NOT NULL,
        date TEXT NOT NULL,
        time TEXT NOT NULL,
        guests INTEGER NOT NULL,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )`);

    // Добавляем новые колонки если их нет
    db.run(`ALTER TABLE dishes ADD COLUMN image TEXT`, (err) => {
        if (err && !err.message.includes('duplicate column')) {
            console.error('Error adding image column:', err.message);
        }
    });
    
    db.run(`ALTER TABLE dishes ADD COLUMN weight TEXT`, (err) => {
        if (err && !err.message.includes('duplicate column')) {
            console.error('Error adding weight column:', err.message);
        }
    });
    
    // Миграция для reservations
    db.run(`ALTER TABLE reservations ADD COLUMN user_id INTEGER`, (err) => {
        if (err && !err.message.includes('duplicate column')) {
            console.error('Error adding user_id column:', err.message);
        }
    });
    
    db.run(`ALTER TABLE reservations ADD COLUMN name TEXT`, (err) => {
        if (err && !err.message.includes('duplicate column')) {
            console.error('Error adding name column:', err.message);
        }
    });
    
    db.run(`ALTER TABLE reservations ADD COLUMN phone TEXT`, (err) => {
        if (err && !err.message.includes('duplicate column')) {
            console.error('Error adding phone column:', err.message);
        }
    });
    
    db.run(`ALTER TABLE reservations ADD COLUMN guests INTEGER`, (err) => {
        if (err && !err.message.includes('duplicate column')) {
            console.error('Error adding guests column:', err.message);
        }
    });

    // Создаем админа по умолчанию
    db.get("SELECT COUNT(*) as count FROM users WHERE role = 'admin'", (err, row) => {
        if (row && row.count === 0) {
            db.run("INSERT INTO users (username, password, role) VALUES (?, ?, ?)", ['admin', 'admin', 'admin']);
        }
    });

    // Заполнение начальными данными
    const dishes = [
        // Закуски
        ['БРУСКЕТТА С ТОМАТАМИ', 'Хрустящий хлеб, томаты, базилик, моцарелла', 420, 'appetizers', null, '150г'],
        ['СЫРНАЯ ТАРЕЛКА', 'Ассорти европейских сыров с медом и орехами', 850, 'appetizers', null, '200г'],
        // Салаты
        ['ЦЕЗАРЬ', 'Листья салата, куриная грудка, пармезан, соус Цезарь', 650, 'salads', null, '250г'],
        ['ГРЕЧЕСКИЙ', 'Огурцы, помидоры, оливки, фета, оливковое масло', 580, 'salads', null, '220г'],
        // Основные блюда
        ['СТЕЙК РИБАЙ', 'Говяжья вырезка, специи, сливочное масло', 1850, 'main-dishes', null, '300г'],
        ['ЛОСОСЬ НА ГРИЛЕ', 'Свежий лосось, лимон, зелень', 1450, 'main-dishes', null, '250г'],
        // Гарниры
        ['КАРТОФЕЛЬ ФРИ', 'Хрустящий картофель с солью и специями', 320, 'sides', null, '200г'],
        ['ОВОЩИ НА ГРИЛЕ', 'Микс сезонных овощей на гриле', 380, 'sides', null, '180г'],
        // Соусы
        ['СОУС БАРБЕКЮ', null, 120, 'sauces', null, '50г'],
        ['ЧЕСНОЧНЫЙ СОУС', null, 100, 'sauces', null, '50г'],
        // Алкогольные напитки
        ['МОХИТО КЛАССИЧЕСКИЙ', 'Белый ром, лайм, мята, содовая', 450, 'alcoholic', null, '300мл'],
        ['ВИСКИ ДЖЕМЕСОН', null, 350, 'alcoholic', null, '40мл'],
        // Безалкогольные напитки
        ['ЛИМОНАД', 'Свежий лимон, мята, содовая', 280, 'non-alcoholic', null, '300мл'],
        ['КОФЕ ЭСПРЕССО', null, 180, 'non-alcoholic', null, '30мл']
    ];

    db.get("SELECT COUNT(*) as count FROM dishes", (err, row) => {
        if (row.count === 0) {
            const stmt = db.prepare("INSERT INTO dishes (name, description, price, category, image, weight) VALUES (?, ?, ?, ?, ?, ?)");
            dishes.forEach(dish => stmt.run(dish));
            stmt.finalize();
        }
    });
});

// API маршруты
app.get('/api/dishes', (req, res) => {
    const category = req.query.category;
    let query = "SELECT * FROM dishes";
    let params = [];

    if (category) {
        query += " WHERE category = ?";
        params.push(category);
    }

    db.all(query, params, (err, rows) => {
        if (err) {
            res.status(500).json({ error: err.message });
            return;
        }
        res.json(rows);
    });
});

app.post('/api/dishes', upload.single('image'), (req, res) => {
    const { name, description, price, category, weight } = req.body;
    const image = req.file ? `/images/${req.file.filename}` : null;
    
    // Проверяем структуру таблицы
    db.all("PRAGMA table_info(dishes)", (err, columns) => {
        if (err) {
            res.status(500).json({ error: err.message });
            return;
        }
        
        const hasImage = columns.some(col => col.name === 'image');
        const hasWeight = columns.some(col => col.name === 'weight');
        
        let query, params;
        
        if (hasImage && hasWeight) {
            query = "INSERT INTO dishes (name, description, price, category, image, weight) VALUES (?, ?, ?, ?, ?, ?)";
            params = [name, description || null, price, category, image, weight || null];
        } else {
            query = "INSERT INTO dishes (name, description, price, category) VALUES (?, ?, ?, ?)";
            params = [name, description || null, price, category];
        }
        
        db.run(query, params, function(err) {
            if (err) {
                res.status(500).json({ error: err.message });
                return;
            }
            res.json({ id: this.lastID });
        });
    });
});

app.put('/api/dishes/:id', upload.single('image'), (req, res) => {
    const { name, description, price, category, weight } = req.body;
    const id = req.params.id;
    const image = req.file ? `/images/${req.file.filename}` : null;
    
    let query = "UPDATE dishes SET name = ?, description = ?, price = ?, category = ?, weight = ?";
    let params = [name, description || null, price, category, weight || null];
    
    if (image) {
        query += ", image = ?";
        params.push(image);
    }
    
    query += " WHERE id = ?";
    params.push(id);
    
    db.run(query, params, function(err) {
        if (err) {
            res.status(500).json({ error: err.message });
            return;
        }
        res.json({ changes: this.changes });
    });
});

app.delete('/api/dishes/:id', (req, res) => {
    const id = req.params.id;
    
    db.run("DELETE FROM dishes WHERE id = ?", id, function(err) {
        if (err) {
            res.status(500).json({ error: err.message });
            return;
        }
        res.json({ changes: this.changes });
    });
});

// Аутентификация
app.post('/api/login', (req, res) => {
    const { username, password } = req.body;
    
    db.get("SELECT * FROM users WHERE username = ? AND password = ?", [username, password], (err, user) => {
        if (err) {
            res.status(500).json({ error: err.message });
            return;
        }
        if (user) {
            res.json({ success: true, role: user.role, username: user.username, userId: user.id });
        } else {
            res.status(401).json({ error: 'Неверные данные' });
        }
    });
});

app.post('/api/register', (req, res) => {
    const { username, password } = req.body;
    
    db.run("INSERT INTO users (username, password, role) VALUES (?, ?, 'guest')", [username, password], function(err) {
        if (err) {
            if (err.message.includes('UNIQUE constraint failed')) {
                res.status(400).json({ error: 'Пользователь уже существует' });
            } else {
                res.status(500).json({ error: err.message });
            }
            return;
        }
        res.json({ success: true, message: 'Регистрация успешна' });
    });
});

// Брони
app.post('/api/reservations', (req, res) => {
    const { userId, name, phone, date, time, guests } = req.body;
    
    console.log('Полученные данные для брони:', { userId, name, phone, date, time, guests });
    
    // Проверяем обязательные поля
    if (!name || !phone || !date || !time || !guests) {
        return res.status(400).json({ error: 'Не все обязательные поля заполнены' });
    }
    
    db.run("INSERT INTO reservations (user_id, name, phone, date, time, guests) VALUES (?, ?, ?, ?, ?, ?)",
        [userId || null, name, phone, date, time, guests], function(err) {
        if (err) {
            console.error('Ошибка при сохранении брони:', err);
            res.status(500).json({ error: err.message });
            return;
        }
        console.log('Бронь успешно сохранена с ID:', this.lastID);
        res.json({ success: true, id: this.lastID });
    });
});

app.get('/api/reservations', (req, res) => {
    db.all(`SELECT r.*, u.username 
            FROM reservations r 
            LEFT JOIN users u ON r.user_id = u.id 
            ORDER BY r.date DESC, r.time DESC`, (err, rows) => {
        if (err) {
            res.status(500).json({ error: err.message });
            return;
        }
        res.json(rows);
    });
});

app.get('/api/guests', (req, res) => {
    db.all(`SELECT DISTINCT r.name, r.phone, u.username 
            FROM reservations r 
            LEFT JOIN users u ON r.user_id = u.id 
            ORDER BY r.name`, (err, rows) => {
        if (err) {
            res.status(500).json({ error: err.message });
            return;
        }
        res.json(rows);
    });
});

app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
});