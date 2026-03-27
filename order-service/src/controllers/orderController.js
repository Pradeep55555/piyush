const { pool } = require('../config/db');
const logger = require('../utils/logger');

const createOrder = async (req, res) => {
  const { product_name, quantity } = req.body;
  const userId = req.user.id;

  try {
    const result = await pool.query(
      `INSERT INTO orders (user_id, product_name, quantity)
       VALUES ($1, $2, $3)
       RETURNING id, user_id, product_name, quantity, created_at`,
      [userId, product_name, quantity]
    );

    const order = result.rows[0];
    logger.info('Order created', { orderId: order.id, userId });

    return res.status(201).json({
      success: true,
      message: 'Order created successfully',
      data: { order },
    });
  } catch (err) {
    logger.error('Create order error', { error: err.message });
    return res.status(500).json({ success: false, message: 'Internal server error' });
  }
};

const getOrders = async (req, res) => {
  const userId = req.user.id;
  const page = Math.max(1, parseInt(req.query.page, 10) || 1);
  const limit = Math.min(100, Math.max(1, parseInt(req.query.limit, 10) || 10));
  const offset = (page - 1) * limit;

  try {
    const [ordersResult, countResult] = await Promise.all([
      pool.query(
        `SELECT id, user_id, product_name, quantity, created_at
         FROM orders
         WHERE user_id = $1
         ORDER BY created_at DESC
         LIMIT $2 OFFSET $3`,
        [userId, limit, offset]
      ),
      pool.query('SELECT COUNT(*) FROM orders WHERE user_id = $1', [userId]),
    ]);

    const total = parseInt(countResult.rows[0].count, 10);

    return res.status(200).json({
      success: true,
      data: {
        orders: ordersResult.rows,
        pagination: {
          total,
          page,
          limit,
          totalPages: Math.ceil(total / limit),
        },
      },
    });
  } catch (err) {
    logger.error('Get orders error', { error: err.message });
    return res.status(500).json({ success: false, message: 'Internal server error' });
  }
};

module.exports = { createOrder, getOrders };
