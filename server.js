const express = require('express');
const { randomUUID } = require('crypto');
const Database = require('better-sqlite3');

const app = express();
const PORT = 3000;

// Connect SQLite database
const db = new Database('students.db');

// Create students table
db.exec(`
    CREATE TABLE IF NOT EXISTS students (
        id TEXT PRIMARY KEY,
        name TEXT NOT NULL,
        email TEXT NOT NULL UNIQUE,
        phone TEXT NOT NULL,
        college TEXT NOT NULL,
        course TEXT NOT NULL,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
`);

console.log('SQLite database connected successfully!');

// EJS template engine
app.set('view engine', 'ejs');

// Middleware
app.use(express.urlencoded({ extended: true }));
app.use(express.static('public'));

// GET - Display registration form
app.get('/', (req, res) => {
    res.render('index', {
        message: '',
        student: null
    });
});

// POST - Handle registration
app.post('/submit', (req, res) => {

    const { name, email, phone, college, course } = req.body;

    const student = {
        name: typeof name === 'string' ? name.trim() : '',
        email: typeof email === 'string' ? email.trim().toLowerCase() : '',
        phone: typeof phone === 'string' ? phone.trim() : '',
        college: typeof college === 'string' ? college.trim() : '',
        course: typeof course === 'string' ? course.trim() : ''
    };

    // Required field validation
    if (
        !student.name ||
        !student.email ||
        !student.phone ||
        !student.college ||
        !student.course
    ) {
        return res.status(400).send('All fields are required.');
    }

    // Name validation
    if (!/^[A-Za-z ]{3,60}$/.test(student.name)) {
        return res.status(400).send('Enter a valid full name.');
    }

    // Email validation
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(student.email)) {
        return res.status(400).send('Enter a valid email address.');
    }

    // Indian mobile validation
    if (!/^[6-9][0-9]{9}$/.test(student.phone)) {
        return res.status(400).send('Enter a valid 10-digit mobile number.');
    }

    // College validation
    if (student.college.length < 2 || student.college.length > 100) {
        return res.status(400).send('Enter a valid college name.');
    }

    // Course validation
    if (student.course.length < 2 || student.course.length > 60) {
        return res.status(400).send('Enter a valid course.');
    }

    // Generate student ID
    const id = randomUUID();

    try {
        // Save student permanently in SQLite
        const insertStudent = db.prepare(`
            INSERT INTO students
            (id, name, email, phone, college, course)
            VALUES (?, ?, ?, ?, ?, ?)
        `);

        insertStudent.run(
            id,
            student.name,
            student.email,
            student.phone,
            student.college,
            student.course
        );

        res.redirect('/success/' + id);

    } catch (error) {

        if (error.code === 'SQLITE_CONSTRAINT_UNIQUE') {
            return res.status(409).send(
                'This email is already registered. Please use another email.'
            );
        }

        console.error(error);
        res.status(500).send('Registration failed. Please try again.');
    }
});

// GET - Display registered student
app.get('/success/:id', (req, res) => {

    const student = db.prepare(
        'SELECT * FROM students WHERE id = ?'
    ).get(req.params.id);

    if (!student) {
        return res.redirect('/');
    }

    res.render('index', {
        message: 'Registration successful!',
        student
    });
});
// GET - Display all registered students
app.get('/students', (req, res) => {
    const students = db.prepare(
        'SELECT * FROM students ORDER BY created_at DESC'
    ).all();

    res.render('students', { students });
});
// Start server
app.listen(PORT, () => {
    console.log(`Server running at http://localhost:${PORT}`);
});