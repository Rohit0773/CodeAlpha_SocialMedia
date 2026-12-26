const express = require('express');
const mongoose = require('mongoose');
require('dotenv').config();

const app = express();

app.use(express.json());

mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost/test')
  .then(() => console.log('DB connected'))
  .catch(err => console.error('DB error:', err));

app.use('/api/auth', require('./backend/routes/auth'));
app.use('/api/users', require('./backend/routes/users'));
app.use('/api/posts', require('./backend/routes/posts'));

app.get('/', (req, res) => res.json({ message: 'API running' }));

app.listen(5000, () => console.log('Server on port 5000'));