const express = require('express');
const morgan = require('morgan');
const stringAnalyzerRoutes = require('./routes/stringAnalyzer.routes');

const app = express();

app.use(express.json());
app.use(morgan('dev'));

app.use('/strings', stringAnalyzerRoutes);

app.get('/', (req, res) => {
  res.send('Hello, World!');
});

app.get('/api', (req, res) => {
  res.json({ message: 'Hello from the API!' });
});



module.exports = app;