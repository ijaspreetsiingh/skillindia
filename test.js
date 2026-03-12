// index.js
const express = require('express');
const bodyParser = require('body-parser');
const jwt = require('jsonwebtoken');
const mysql = require('mysql2'); // for MySQL
const cors = require('cors');

const app = express();
const PORT = 5000;
const JWT_SECRET = "your_secret_key"; // change this in production

app.use(cors());
app.use(bodyParser.json());

// MySQL connection
const db = mysql.createConnection({
    host: 'localhost',
    user: 'root',
    password: '',
    database: 'profession_db' // create this database manually
});

db.connect(err => {
    if (err) throw err;
    console.log("Connected to MySQL");
});

// Middleware to verify JWT
function verifyToken(req, res, next) {
    const token = req.headers['authorization'];
    if (!token) return res.status(401).send({ message: "No token provided" });

    jwt.verify(token, JWT_SECRET, (err, decoded) => {
        if (err) return res.status(401).send({ message: "Invalid token" });
        req.userId = decoded.id;
        next();
    });
}

// -------------------- Auth Routes -------------------- //
// Simple login route (no signup for simplicity)
app.post('/login', (req, res) => {
    const { username, password } = req.body;
    // replace this with proper DB check
    if(username === "admin" && password === "admin123") {
        const token = jwt.sign({ id: 1, username: "admin" }, JWT_SECRET, { expiresIn: '1h' });
        return res.json({ token });
    } else {
        return res.status(401).json({ message: "Invalid credentials" });
    }
});

// -------------------- CRUD Routes -------------------- //

// Get all professionals
app.get('/professionals', verifyToken, (req, res) => {
    db.query("SELECT * FROM professionals", (err, results) => {
        if(err) return res.status(500).send(err);
        res.json(results);
    });
});

// Add new professional
app.post('/professionals', verifyToken, (req, res) => {
    const { name, role, email } = req.body;
    db.query("INSERT INTO professionals (name, role, email) VALUES (?, ?, ?)", [name, role, email], (err, result) => {
        if(err) return res.status(500).send(err);
        res.json({ message: "Professional added", id: result.insertId });
    });
});

// Update professional
app.put('/professionals/:id', verifyToken, (req, res) => {
    const { id } = req.params;
    const { name, role, email } = req.body;
    db.query("UPDATE professionals SET name=?, role=?, email=? WHERE id=?", [name, role, email, id], (err) => {
        if(err) return res.status(500).send(err);
        res.json({ message: "Professional updated" });
    });
});

// Delete professional
app.delete('/professionals/:id', verifyToken, (req, res) => {
    const { id } = req.params;
    db.query("DELETE FROM professionals WHERE id=?", [id], (err) => {
        if(err) return res.status(500).send(err);
        res.json({ message: "Professional deleted" });
    });
});

app.listen(PORT, () => console.log(`Server running on http://localhost:${PORT}`));