require('dotenv').config();
const express = require('express');
const cors = require('cors');
const connectDB = require('./config/db');
const boardRoutes = require('./routes/board.routes');

const app = express();
const PORT = process.env.PORT || 5000;


connectDB();

const corsOptions = {
  origin: process.env.FRONTEND_URL,
  credentials: true,
  optionsSuccessStatus: 200
};


app.use(cors(corsOptions));
app.use(express.json());


app.use('/api', boardRoutes);


app.use((req, res) => {
  res.status(404).json({
    success: false,
    error: 'Route not found'
  });
});


app.listen(PORT, () => {
  console.log(` Server running on http://localhost:${PORT}`);
});
