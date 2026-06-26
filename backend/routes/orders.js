const express = require('express');
const router = express.Router();
const db = require('../db');
const { authenticateToken, requireAdmin } = require('../middleware/auth');

// Get My Orders (Client view)
router.get('/me', authenticateToken, async (req, res) => {
  try {
    const userId = req.user.id;
    // Obtener las órdenes
    const [orders] = await db.query('SELECT * FROM Orders WHERE user_id = ? ORDER BY created_at DESC', [userId]);

    // Para cada orden, obtener sus items
    for (let order of orders) {
       const [items] = await db.query(`
         SELECT oi.*, p.name as product_name, p.imageUrl as product_image 
         FROM OrderItems oi 
         JOIN Products p ON oi.product_id = p.id 
         WHERE oi.order_id = ?
       `, [order.id]);
       order.items = items;
    }

    res.json(orders);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Database error fetching orders' });
  }
});

// Get All Orders (Admin View)
router.get('/all', authenticateToken, requireAdmin, async (req, res) => {
  try {
    // Obtener todas las órdenes con el email del usuario
    const [orders] = await db.query(`
      SELECT o.*, u.email as user_email 
      FROM Orders o 
      JOIN Users u ON o.user_id = u.id 
      ORDER BY o.created_at DESC
    `);

    // Obtener items por orden
    for (let order of orders) {
       const [items] = await db.query(`
         SELECT oi.*, p.name as product_name 
         FROM OrderItems oi 
         JOIN Products p ON oi.product_id = p.id 
         WHERE oi.order_id = ?
       `, [order.id]);
       order.items = items;
    }

    res.json(orders);
  } catch(err) {
    console.error(err);
    res.status(500).json({ error: 'Database error fetching all orders' });
  }
});

module.exports = router;
