const express = require('express');
const router = express.Router();
const db = require('../db');
const { authenticateToken, requireAdmin } = require('../middleware/auth');

// Get all products
router.get('/', async (req, res) => {
  try {
    const [rows] = await db.query('SELECT * FROM Products');
    // Mapear estrictamente los tipos para que Flutter los reciba de forma nativa sin quejarse
    const products = rows.map(r => ({
      ...r,
      id: r.id.toString(),                 // Flutter espera String para el product.id
      price: parseFloat(r.price),          // Flutter espera double (número explícito, no texto de Decimal)
      options: typeof r.options === 'string' ? JSON.parse(r.options) : (r.options || []),
      gallery_urls: typeof r.gallery_urls === 'string' ? JSON.parse(r.gallery_urls) : (r.gallery_urls || [])
    }));
    res.json(products);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Database error fetching products' });
  }
});

// Admin ONLY: ADD a new product
router.post('/', authenticateToken, requireAdmin, async (req, res) => {
  try {
    const { name, brand, imageUrl, price, options, description } = req.body;
    const optionsJson = JSON.stringify(options || []);
    const [result] = await db.query(
      'INSERT INTO Products (name, brand, imageUrl, price, options, description) VALUES (?, ?, ?, ?, ?, ?)',
      [name, brand, imageUrl, price, optionsJson, description]
    );

    const [newProduct] = await db.query('SELECT * FROM Products WHERE id = ?', [result.insertId]);
    res.status(201).json(newProduct[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Database error adding product' });
  }
});

// Admin ONLY: UPDATE a product
router.put('/:id', authenticateToken, requireAdmin, async (req, res) => {
  try {
    const { id } = req.params;
    const { name, brand, imageUrl, price, options, description } = req.body;
    const optionsJson = JSON.stringify(options || []);
    
    await db.query(
      'UPDATE Products SET name = ?, brand = ?, imageUrl = ?, price = ?, options = ?, description = ? WHERE id = ?',
      [name, brand, imageUrl, price, optionsJson, description, id]
    );

    const [updatedProduct] = await db.query('SELECT * FROM Products WHERE id = ?', [id]);
    if (updatedProduct.length === 0) {
      return res.status(404).json({ error: 'Producto no encontrado' });
    }
    
    const prod = updatedProduct[0];
    res.json({
      ...prod,
      id: prod.id.toString(),
      price: parseFloat(prod.price),
      options: typeof prod.options === 'string' ? JSON.parse(prod.options) : (prod.options || []),
      gallery_urls: typeof prod.gallery_urls === 'string' ? JSON.parse(prod.gallery_urls) : (prod.gallery_urls || [])
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Database error updating product' });
  }
});

// Admin ONLY: DELETE a product
router.delete('/:id', authenticateToken, requireAdmin, async (req, res) => {
  try {
    const { id } = req.params;
    
    const [result] = await db.query('DELETE FROM Products WHERE id = ?', [id]);
    if (result.affectedRows === 0) {
      return res.status(404).json({ error: 'Producto no encontrado' });
    }
    
    res.json({ message: 'Producto eliminado exitosamente' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Database error deleting product' });
  }
});

module.exports = router;
