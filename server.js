require('dotenv').config();
const express = require('express');
const cookieParser = require('cookie-parser');
const cors = require('cors');
const path = require('path');
const connectDB = require('./backend/config/db');

const app = express();
const PORT = process.env.PORT || 5000;

connectDB();

app.use(cors({ origin: true, credentials: true }));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());

app.use(express.static(path.join(__dirname, 'public')));

app.use('/api/auth',         require('./backend/routes/auth'));
app.use('/api/bmi',          require('./backend/routes/bmi'));
app.use('/api/workout',      require('./backend/routes/workout'));
app.use('/api/subscription', require('./backend/routes/subscription'));
app.use('/api/dashboard',    require('./backend/routes/dashboard'));
app.use('/api/contact',      require('./backend/routes/contact'));

app.get('/{*path}', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

app.listen(PORT, '0.0.0.0', () => {
  console.log(`NEXFIT server running on port ${PORT}`);
});
