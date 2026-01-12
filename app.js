const express = require('express');
const app = express();
const path = require('path');
const route = require('./routes/route');
const expressLayouts = require('express-ejs-layouts');
const session = require('express-session');
const cookieParser = require('cookie-parser');
const upload = require('express-fileupload');
const dotenv = require('dotenv');
dotenv.config({ path: "./config.env" });
const mongoose = require('mongoose');
mongoose.connect('mongodb://127.0.0.1:27017/law_crm')
  .then(() => console.log('✅ MongoDB Connected'))
  .catch(err => console.log('❌ MongoDB Error:', err));



app.set('views', path.join(__dirname, '/views'));
app.set('view engine', 'ejs');
app.use(upload());

app.use(express.json());
app.use(session({ resave: false, saveUninitialized: true, secret: 'nodedemo' }));
app.use(cookieParser());

app.use(express.static(__dirname + '/public'));

app.use('/', route);
app.use(express.urlencoded({ extended: true }));
const caseRoutes = require('./routes/cases'); // Create if missing
app.use('/cases', caseRoutes);

// Existing main routes
app.use('/', require('./routes/route'));

app.use('/', route);

const http = require("http").createServer(app);

const port = 3000

http.listen(port, () => {
    console.log(`Server running on port ${port}`)
    console.log(`http://localhost:${port}`)
});

//backend code 
//matter 
// Add to static files (if not exists)
app.use(express.static('public'));

// ADD THESE LINES
                // ← Line 2  
app.use(express.static('views'));                  // ← Line 3 (for EJS)


// body parser for JSON + forms
app.use(express.urlencoded({ extended: true }));
app.use(express.json());

const mainRoutes = require('./routes/route');
const caseApiRoutes = require('./routes/cases');

// Admin UI routes
app.use('/', mainRoutes);

// APIs (backend)
app.use('/', caseApiRoutes);   // exposes /api/cases* from cases.js

//matter

// Add after existing mongoose connection
const mattersRouter = require('./routes/matters');
app.use('/', mattersRouter);

// Add to app.js (after other routes)
const casesRouter = require('./routes/cases');
app.use('/api', casesRouter);

// ADD THIS AFTER other routes (like dashboard):
app.use('/matters', mattersRouter);  // ← ONLY THIS LINE
// MUST BE:
app.use('/matters', require('./routes/matters'));

