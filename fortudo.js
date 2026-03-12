// backend/server.js
const express = require("express");
const cors = require("cors");
const mysql = require("mysql2");

const app = express();
app.use(cors());
app.use(express.json());

// Database connection
const db = mysql.createConnection({
  host: "localhost",
  user: "root",
  password: "",  // apka DB password
  database: "todo_app"
});

// Create table if not exists
db.query(`
  CREATE TABLE IF NOT EXISTS todos (
    id INT AUTO_INCREMENT PRIMARY KEY,
    text VARCHAR(255) NOT NULL,
    completed BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
  )
`);

// Get all todos
app.get("/todos", (req, res) => {
  db.query("SELECT * FROM todos ORDER BY created_at DESC", (err, result) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(result);
  });
});

// Add todo
app.post("/todos", (req, res) => {
  const { text } = req.body;
  db.query("INSERT INTO todos(text) VALUES(?)", [text], (err, result) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json({ id: result.insertId, text, completed: false });
  });
});

// Update todo
app.put("/todos/:id", (req, res) => {
  const { text } = req.body;
  db.query("UPDATE todos SET text=? WHERE id=?", [text, req.params.id], (err) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json({ message: "Todo updated" });
  });
});

// Toggle completed
app.put("/todos/:id/toggle", (req, res) => {
  db.query("UPDATE todos SET completed = !completed WHERE id=?", [req.params.id], (err) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json({ message: "Todo toggled" });
  });
});

// Delete todo
app.delete("/todos/:id", (req, res) => {
  db.query("DELETE FROM todos WHERE id=?", [req.params.id], (err) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json({ message: "Todo deleted" });
  });
});

app.listen(3000, () => console.log("Server running on port 3000"));