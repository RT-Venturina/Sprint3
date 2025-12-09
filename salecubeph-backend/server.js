const express = require('express');
const mysql = require('mysql2');
const cors = require('cors');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
require('dotenv').config();

const app = express();
const port = process.env.PORT || 3000;
const JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key';

// Middleware
app.use(cors());
app.use(express.json());

// MySQL connection
const db = mysql.createConnection({
  host: process.env.DB_HOST || 'localhost',
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'salecubeph',
  port: process.env.DB_PORT || 3306
});

// Connect to MySQL
db.connect((err) => {
  if (err) {
    console.error('Database connection failed: ', err);
    return;
  }
  console.log('✅ Connected to MySQL database');
});

// Authentication middleware
const authenticateToken = (req, res, next) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];

  if (!token) {
    return res.status(401).json({ message: 'Access token required' });
  }

  jwt.verify(token, JWT_SECRET, (err, user) => {
    if (err) {
      return res.status(403).json({ message: 'Invalid token' });
    }
    req.user = user;
    next();
  });
};

console.log("JWT_SECRET:", JWT_SECRET);
// ==================== AUTHENTICATION ROUTES ====================

// Login endpoint
app.post('/api/auth/login', async (req, res) => {
  try {
    const { username, password } = req.body;

    if (!username || !password) {
      return res.status(400).json({ message: 'Username and password required' });
    }

    // For demo purposes - in production, use hashed passwords
    if (username === 'admin' && password === 'adminonly123') {
      const token = jwt.sign(
        { user_id: 1, username: 'admin', role: 'admin' },
        JWT_SECRET,
        { expiresIn: '24h' }
      );

      return res.json({
        token,
        user: {
          user_id: 1,
          username: 'admin',
          role: 'admin'
        }
      });
    }

    if (username === 'staff' && password === '14salecubeph') {
      const token = jwt.sign(
        { user_id: 2, username: 'staff', role: 'staff' },
        JWT_SECRET,
        { expiresIn: '24h' }
      );

      return res.json({
        token,
        user: {
          user_id: 2,
          username: 'staff',
          role: 'staff'
        }
      });
    }

    res.status(401).json({ message: 'Invalid credentials' });

  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ message: 'Server error during login' });
  }
});

// ==================== PRODUCT ROUTES ====================

// Get all products with stock information
app.get('/api/products', authenticateToken, (req, res) => {
  const query = `
    SELECT 
      p.product_id,
      p.product_name,
      p.brand,
      p.category,
      p.variant,
      p.size,
      p.unit_price,
      s.stock_level,
      s.stock_in,
      s.stock_out,
      s.reorder_level,
      s.total_sales_qty,
      s.total_sales_value,
      s.last_sale_date,
      s.status
    FROM products p
    LEFT JOIN stocks s ON p.product_id = s.product_id
    ORDER BY p.product_name
  `;

  db.execute(query, (err, results) => {
    if (err) {
      console.error('Database error:', err);
      return res.status(500).json({ message: 'Failed to fetch products' });
    }
    res.json(results);
  });
});

// Add new product (Admin only) - ✅ FIXED VERSION
app.post('/api/products', authenticateToken, (req, res) => {
  if (req.user.role !== 'admin') {
    return res.status(403).json({ message: 'Admin access required' });
  }

  const { 
    product_name, 
    brand, 
    category, 
    variant, 
    size, 
    unit_price,
    initial_stock,    // ✅ ADDED: Get initial_stock from request
    reorder_level     // ✅ ADDED: Get reorder_level from request
  } = req.body;

  if (!product_name || !brand || !category || !unit_price) {
    return res.status(400).json({ message: 'Required fields missing' });
  }

  // ✅ Set defaults if not provided
  const stockLevel = initial_stock !== undefined ? parseInt(initial_stock) : 0;
  const reorderLevel = reorder_level !== undefined ? parseInt(reorder_level) : 10;

  // ✅ Determine initial status based on stock level
  let status = 'In Stock';
  if (stockLevel <= 0) {
    status = 'Out of Stock';
  } else if (stockLevel < reorderLevel) {
    status = 'Low Stock';
  }

  console.log('=== BACKEND: Creating Product ===');
  console.log('Product Name:', product_name);
  console.log('Initial Stock:', stockLevel);
  console.log('Reorder Level:', reorderLevel);
  console.log('Status:', status);

  const productQuery = `
    INSERT INTO products (product_name, brand, category, variant, size, unit_price) 
    VALUES (?, ?, ?, ?, ?, ?)
  `;

  db.execute(
    productQuery,
    [product_name, brand, category, variant, size, unit_price],
    (err, results) => {
      if (err) {
        console.error('Database error:', err);
        return res.status(500).json({ message: 'Failed to add product' });
      }

      // ✅ FIXED: Create stock entry with the provided initial_stock and reorder_level
      const stockQuery = `
        INSERT INTO stocks (product_id, stock_level, stock_in, stock_out, reorder_level, status) 
        VALUES (?, ?, ?, 0, ?, ?)
      `;

      db.execute(
        stockQuery, 
        [results.insertId, stockLevel, stockLevel, reorderLevel, status], // ✅ Use actual values
        (err) => {
          if (err) {
            console.error('Stock creation error:', err);
            return res.status(500).json({ message: 'Product added but stock creation failed' });
          }

          console.log('✅ Product and stock created successfully!');
          res.json({
            message: 'Product added successfully',
            product_id: results.insertId,
            initial_stock: stockLevel,
            reorder_level: reorderLevel,
            status: status
          });
        }
      );
    }
  );
});

// Update product (Admin only)
app.put('/api/products/:id', authenticateToken, (req, res) => {
  if (req.user.role !== 'admin') {
    return res.status(403).json({ message: 'Admin access required' });
  }

  const productId = req.params.id;
  const { product_name, brand, category, variant, size, unit_price } = req.body;

  const query = `
    UPDATE products 
    SET product_name = ?, brand = ?, category = ?, variant = ?, size = ?, unit_price = ?
    WHERE product_id = ?
  `;

  db.execute(
    query,
    [product_name, brand, category, variant, size, unit_price, productId],
    (err, results) => {
      if (err) {
        console.error('Database error:', err);
        return res.status(500).json({ message: 'Failed to update product' });
      }

      if (results.affectedRows === 0) {
        return res.status(404).json({ message: 'Product not found' });
      }

      res.json({ message: 'Product updated successfully' });
    }
  );
});

// Delete product (Admin only)
app.delete('/api/products/:id', authenticateToken, (req, res) => {
  if (req.user.role !== 'admin') {
    return res.status(403).json({ message: 'Admin access required' });
  }

  const productId = req.params.id;

  // Start a transaction to delete stocks first, then product
  db.beginTransaction((err) => {
    if (err) {
      console.error('Transaction error:', err);
      return res.status(500).json({ message: 'Failed to delete product' });
    }

    // First, delete associated stock records
    db.execute('DELETE FROM stocks WHERE product_id = ?', [productId], (err) => {
      if (err) {
        return db.rollback(() => {
          console.error('Delete stocks error:', err);
          res.status(500).json({ message: 'Failed to delete product stocks' });
        });
      }

      // Then delete the product
      db.execute('DELETE FROM products WHERE product_id = ?', [productId], (err, results) => {
        if (err) {
          return db.rollback(() => {
            console.error('Delete product error:', err);
            res.status(500).json({ message: 'Failed to delete product' });
          });
        }

        if (results.affectedRows === 0) {
          return db.rollback(() => {
            res.status(404).json({ message: 'Product not found' });
          });
        }

        db.commit((err) => {
          if (err) {
            return db.rollback(() => {
              console.error('Commit error:', err);
              res.status(500).json({ message: 'Failed to commit transaction' });
            });
          }
          res.json({ message: 'Product deleted successfully' });
        });
      });
    });
  });
});

// ==================== STOCK ROUTES ====================

// Update stock levels (Staff and Admin)
app.put('/api/stocks/:productId', authenticateToken, (req, res) => {
  const { productId } = req.params;
  const { stock_in, stock_out } = req.body;

  // Get current stock
  const getCurrentStockQuery = 'SELECT stock_level FROM stocks WHERE product_id = ?';

  db.execute(getCurrentStockQuery, [productId], (err, results) => {
    if (err) {
      console.error('Database error:', err);
      return res.status(500).json({ message: 'Failed to fetch current stock' });
    }

    if (results.length === 0) {
      return res.status(404).json({ message: 'Product not found' });
    }

    const currentStock = results[0].stock_level;
    const newStockIn = stock_in || 0;
    const newStockOut = stock_out || 0;
    
    // Calculate new stock level
    const newStockLevel = currentStock + newStockIn - newStockOut;

    // Determine status based on stock level
    let status = 'In Stock';
    if (newStockLevel <= 0) {
      status = 'Out of Stock';
    } else if (newStockLevel < 10) {
      status = 'Low Stock';
    }

    const updateQuery = `
      UPDATE stocks 
      SET 
        stock_level = ?,
        stock_in = stock_in + ?,
        stock_out = stock_out + ?,
        total_sales_qty = total_sales_qty + ?,
        total_sales_value = total_sales_value + (? * (SELECT unit_price FROM products WHERE product_id = ?)),
        last_sale_date = ?,
        status = ?
      WHERE product_id = ?
    `;

    const updateTime = newStockOut > 0 ? new Date() : null;

    db.execute(
      updateQuery,
      [
        newStockLevel,
        newStockIn,
        newStockOut,
        newStockOut,
        newStockOut,
        productId,
        updateTime,
        status,
        productId
      ],
      (err, results) => {
        if (err) {
          console.error('Database error:', err);
          return res.status(500).json({ message: 'Failed to update stock' });
        }

        res.json({ 
          message: 'Stock updated successfully',
          new_stock_level: newStockLevel,
          status: status
        });
      }
    );
  });
});

// Get low stock alerts
app.get('/api/alerts/low-stock', authenticateToken, (req, res) => {
  const query = `
    SELECT 
      p.product_id,
      p.product_name,
      p.brand,
      p.category,
      s.stock_level,
      s.reorder_level,
      s.status
    FROM products p
    JOIN stocks s ON p.product_id = s.product_id
    WHERE s.stock_level <= s.reorder_level
    ORDER BY s.stock_level ASC
  `;

  db.execute(query, (err, results) => {
    if (err) {
      console.error('Database error:', err);
      return res.status(500).json({ message: 'Failed to fetch low stock alerts' });
    }
    res.json(results);
  });
});

// ==================== ANALYTICS ROUTES ====================

// Get sales analytics
app.get('/api/analytics/sales', authenticateToken, (req, res) => {
  const query = `
    SELECT 
      SUM(total_sales_qty) as total_sales_quantity,
      SUM(total_sales_value) as total_revenue,
      COUNT(*) as total_products,
      SUM(CASE WHEN status = 'Out of Stock' THEN 1 ELSE 0 END) as out_of_stock_count,
      SUM(CASE WHEN status = 'Low Stock' THEN 1 ELSE 0 END) as low_stock_count
    FROM stocks
  `;

  db.execute(query, (err, results) => {
    if (err) {
      console.error('Database error:', err);
      return res.status(500).json({ message: 'Failed to fetch sales analytics' });
    }
    res.json(results[0]);
  });
});

// Get top selling products
app.get('/api/analytics/top-products', authenticateToken, (req, res) => {
  const query = `
    SELECT 
      p.product_name,
      p.brand,
      p.category,
      s.total_sales_qty,
      s.total_sales_value
    FROM products p
    JOIN stocks s ON p.product_id = s.product_id
    ORDER BY s.total_sales_value DESC
    LIMIT 10
  `;

  db.execute(query, (err, results) => {
    if (err) {
      console.error('Database error:', err);
      return res.status(500).json({ message: 'Failed to fetch top products' });
    }
    res.json(results);
  });
});

// ==================== DASHBOARD DATA ====================

// Get dashboard summary
app.get('/api/dashboard', authenticateToken, (req, res) => {
  const dashboardQueries = {
    totalProducts: 'SELECT COUNT(*) as count FROM products',
    lowStockItems: 'SELECT COUNT(*) as count FROM stocks WHERE status = "Low Stock"',
    outOfStockItems: 'SELECT COUNT(*) as count FROM stocks WHERE status = "Out of Stock"',
    totalRevenue: 'SELECT SUM(total_sales_value) as revenue FROM stocks'
  };

  const results = {};
  let completedQueries = 0;
  const totalQueries = Object.keys(dashboardQueries).length;

  Object.keys(dashboardQueries).forEach(key => {
    db.execute(dashboardQueries[key], (err, queryResults) => {
      if (err) {
        console.error(`Error in ${key} query:`, err);
        results[key] = 0;
      } else {
        results[key] = queryResults[0][Object.keys(queryResults[0])[0]];
      }

      completedQueries++;
      if (completedQueries === totalQueries) {
        res.json(results);
      }
    });
  });
});

// Health check endpoint
app.get('/api/health', (req, res) => {
  res.json({ 
    status: 'OK', 
    message: 'SaleCubePH Stock Management API is running',
    timestamp: new Date().toISOString()
  });
});

// Start server
app.listen(port, () => {
  console.log(`🚀 SaleCubePH Backend Server running on http://localhost:${port}`);
  console.log(`📊 Health check: http://localhost:${port}/api/health`);
});