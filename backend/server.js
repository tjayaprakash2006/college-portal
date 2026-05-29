require('dotenv').config();
const express = require("express");
const mysql = require("mysql2");
const cors = require("cors");

const app = express();

app.use(cors());
app.use(express.json());

// =======================
// DATABASE CONNECTION
// =======================
const db = mysql.createConnection({
    host: process.env.DB_HOST,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,// db password is name@year
    database: process.env.DB_NAME
});

db.connect(err => {
    if (err) {
        console.log("Database Error:", err);
    } else {
        console.log("Database Connected");
    }
});

// =======================
// REGISTER
// =======================
app.post("/register", (req, res) => {
    const { username, password } = req.body;

    const sql = "INSERT INTO students (username, password, attendance) VALUES (?, ?, 75)";

    db.query(sql, [username, password], (err, result) => {
        if (err) {
            console.log("REGISTER ERROR:", err);
            return res.json({ success: false });
        }
        res.json({ success: true });
    });
});

// =======================
// LOGIN (STUDENT + ADMIN)
// =======================
app.post("/login", (req, res) => {
    const { username, password } = req.body;

    const sql = "SELECT * FROM students WHERE username=? AND password=?";

    db.query(sql, [username, password], (err, result) => {
        if (err) {
            console.log(err);
            return res.json({ success: false });
        }

        if (result.length > 0) {
            res.json({ success: true });
        } else {
            res.json({ success: false });
        }
    });
});

// =======================
// GET SINGLE STUDENT (DASHBOARD)
// =======================
app.get("/student/:username", (req, res) => {
    const username = req.params.username;

    const sql = "SELECT * FROM students WHERE username=?";

    db.query(sql, [username], (err, result) => {
        if (err || result.length === 0) {
            return res.json({});
        }
        res.json(result[0]);
    });
});

// =======================
// GET ALL STUDENTS (ADMIN)
// =======================
app.get("/students", (req, res) => {
    const sql = "SELECT * FROM students";

    db.query(sql, (err, result) => {
        if (err) {
            console.log(err);
            return res.json([]);
        }
        res.json(result);
    });
});

// =======================
// DELETE STUDENT
// =======================
app.delete("/students/:id", (req, res) => {
    const id = req.params.id;

    const sql = "DELETE FROM students WHERE id=?";

    db.query(sql, [id], (err, result) => {
        if (err) {
            console.log(err);
            return res.json({ success: false });
        }
        res.json({ success: true });
    });
});

// =======================
// UPDATE ATTENDANCE
// =======================
app.put("/students/:id", (req, res) => {
    const id = req.params.id;
    const { attendance } = req.body;

    const sql = "UPDATE students SET attendance=? WHERE id=?";

    db.query(sql, [attendance, id], (err, result) => {
        if (err) {
            console.log(err);
            return res.json({ success: false });
        }
        res.json({ success: true });
    });
});

// =======================
// SERVER START
// =======================
app.listen(5000, () => {
    console.log("Server running on port 5000");
});