require('dotenv').config();
const express = require('express');
const cors = require('cors');
const productsRouter = require('./routes/products');
const checkoutRouter = require('./routes/checkout');
const authRouter = require('./routes/auth');
const ordersRouter = require('./routes/orders'); // Add Orders Router
const proxyRouter = require('./routes/proxy'); // Proxy CORS

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json());

// Routes
app.use('/api/auth', authRouter);
app.use('/api/products', productsRouter);
app.use('/api/checkout', checkoutRouter);
app.use('/api/orders', ordersRouter); // Register Orders Routes
app.use('/api/proxy', proxyRouter); // CORS Proxy

// Base route
app.get('/', (req, res) => {
  res.json({ message: 'Sneakers Shop API running successfully with MySQL!' });
});

// Start server
app.listen(PORT, () => {
  console.log(`Servidor backend corriendo en http://localhost:${PORT}`);
});
