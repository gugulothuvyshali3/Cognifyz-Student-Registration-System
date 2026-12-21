
const express = require('express');
const path = require('path');
const { randomUUID } = require('crypto');

const app = express();
const PORT = 3001;

// Temporary server-side storage
const students = new Map();

// Middleware
app.use(express.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, 'public')));

// EJS configuration
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

// Display registration form
app.get('/', (req, res) => {
    res.render('index', {
        error: null,
        old: {}
    });
});

// Handle form submission
app.post('/submit', (req, res) => {

    const { name, email, phone, college, course } = req.body;

    const old = { name, email, phone, college, course };

    // Server-side required field validation
    if (!name || !email || !phone || !college || !course) {
        return res.status(400).render('index', {
            error: 'All fields are required.',
            old
        });
    }

    // Name validation
    if (!/^[a-zA-Z ]{3,50}$/.test(name.trim())) {
        return res.status(400).render('index', {
            error: 'Please enter a valid name.',
            old
        });
    }

    // Email validation
    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!emailPattern.test(email.trim())) {
        return res.status(400).render('index', {
            error: 'Please enter a valid email address.',
            old
        });
    }

    // Phone validation
    if (!/^[0-9]{10}$/.test(phone)) {
        return res.status(400).render('index', {
            error: 'Phone number must contain exactly 10 digits.',
            old
        });
    }

    // College and course validation
    if (college.trim().length < 2 || course.trim().length < 2) {
        return res.status(400).render('index', {
            error: 'Please enter valid college and course details.',
            old
        });
    }

    // Create student record
    const student = {
        id: randomUUID(),
        name: name.trim(),
        email: email.trim().toLowerCase(),
        phone,
        college: college.trim(),
        course: course.trim(),
        registeredAt: new Date().toLocaleString()
    };

    // Store validated data temporarily in server memory
    students.set(student.id, student);

    console.log('New student registered:', student);

    // Display success page
    res.render('success', student);
});

// Display temporarily stored student records
app.get('/students', (req, res) => {
    res.render('students', {
        students: Array.from(students.values())
    });
});

// Start server
app.listen(PORT, () => {
    console.log('================================');
    console.log(' Cognifyz Task 2 Server Started');
    console.log(` http://localhost:${PORT}`);
    console.log('================================');
});
