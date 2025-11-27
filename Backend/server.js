// 1. Importar dependencias
require('dotenv').config(); // Carga las variables de entorno desde .env
const express = require('express');
const mysql = require('mysql2/promise');
const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const path = require('path');
const cors = require('cors');

// 2. Configuración inicial
const app = express();
const PORT = process.env.PORT || 3000;

// 3. Middlewares
app.use(cors()); // Permite peticiones desde tu frontend (Vue)
app.use(express.json()); // Permite al servidor entender JSON

// Middleware para servir archivos estáticos (imágenes, CSS, etc.)
// Todo lo que esté en la carpeta 'public' será accesible desde la raíz de la URL.
app.use(express.static(path.join(__dirname, 'public')));

// 4. Crear un "pool" de conexiones a la base de datos
// Esto es más eficiente que crear una conexión por cada petición
const pool = mysql.createPool({
  host: process.env.DB_HOST,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_DATABASE,
  port: process.env.DB_PORT,
  decimalNumbers: true, // ¡Esta es la corrección!
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0
});

// 5. Definir la ruta para obtener los productos
app.get('/api/products', async (req, res) => {
  const { category } = req.query; // Obtenemos el parámetro 'category' de la URL

  try {
    let query = 'SELECT id, name, description, price, image, stock FROM products';
    const queryParams = [];

    if (category) {
      query += ' WHERE category = ?';
      queryParams.push(category);
    }

    const [products] = await pool.query(query, queryParams);
    
    res.json(products);
  } catch (error) {
    console.error('Error al obtener productos de la base de datos:', error);
    res.status(500).json({ message: 'Error interno del servidor al obtener los productos.' });
  }
});

// 5a. Ruta para obtener productos DESTACADOS (ej. para la página de inicio)
// Seleccionamos 4 productos al azar para simular que son "destacados"
app.get('/api/products/featured', async (req, res) => {
  try {
    const [featuredProducts] = await pool.query('SELECT id, name, description, price, image, stock FROM products ORDER BY RAND() LIMIT 4');
    res.json(featuredProducts);
  } catch (error) {
    console.error('Error al obtener productos destacados:', error);
    res.status(500).json({ message: 'Error interno del servidor.' });
  }
});

// 5c. Ruta para obtener todas las CATEGORÍAS de productos
app.get('/api/categories', async (req, res) => {
  try {
    const [rows] = await pool.query("SELECT DISTINCT category FROM products WHERE category IS NOT NULL AND category <> '' ORDER BY category ASC");
    // Mapeamos el resultado para obtener un array de strings
    const categories = rows.map(row => row.category);
    res.json(categories);
  } catch (error) {
    console.error('Error al obtener categorías:', error);
    res.status(500).json({ message: 'Error interno del servidor.' });
  }
});

// 5c. Ruta para obtener todas las CATEGORÍAS de productos
app.get('/api/categories', async (req, res) => {
  try {
    const [rows] = await pool.query("SELECT DISTINCT category FROM products WHERE category IS NOT NULL AND category <> '' ORDER BY category ASC");
    // Mapeamos el resultado para obtener un array de strings
    const categories = rows.map(row => row.category);
    res.json(categories);
  } catch (error) {
    console.error('Error al obtener categorías:', error);
    res.status(500).json({ message: 'Error interno del servidor.' });
  }
});

// 5b. Ruta para BUSCAR productos
app.get('/api/products/search', async (req, res) => {
  const { q } = req.query; // Término de búsqueda desde la query string (ej: /api/products/search?q=pastel)
  if (!q) {
    return res.status(400).json({ message: 'El término de búsqueda es requerido.' });
  }
  try {
    const [searchedProducts] = await pool.query('SELECT id, name, description, price, image, stock FROM products WHERE name LIKE ?', [`%${q}%`]);
    res.json(searchedProducts);
  } catch (error) {
    console.error('Error al buscar productos:', error);
    res.status(500).json({ message: 'Error interno del servidor.' });
  }
});

// --- RUTAS DE AUTENTICACIÓN ---

// Endpoint de Registro
app.post('/api/register', async (req, res) => {
  const { name, email, password, phone, address } = req.body;

  if (!name || !email || !password) {
    return res.status(400).json({ message: 'Nombre, correo y contraseña son requeridos.' });
  }

  try {
    const [existingUsers] = await pool.query('SELECT id FROM users WHERE email = ?', [email]);
    if (existingUsers.length > 0) {
      return res.status(409).json({ message: 'El correo electrónico ya está registrado.' });
    }

    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    const [result] = await pool.query(
      'INSERT INTO users (name, email, password, phone, address) VALUES (?, ?, ?, ?, ?)',
      [name, email, hashedPassword, phone || null, address || null]
    );

    res.status(201).json({ message: 'Usuario registrado exitosamente. Ahora puedes iniciar sesión.', userId: result.insertId });

  } catch (error) {
    console.error('Error en el registro:', error);
    res.status(500).json({ message: 'Error interno del servidor.' });
  }
});

// Endpoint de Login
app.post('/api/login', async (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({ message: 'Correo y contraseña son requeridos.' });
  }

  try {
    const [users] = await pool.query('SELECT * FROM users WHERE email = ?', [email]);
    if (users.length === 0) {
      return res.status(401).json({ message: 'Credenciales inválidas.' });
    }
    const user = users[0];
    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(401).json({ message: 'Credenciales inválidas.' });
    }
    const token = jwt.sign(
      { userId: user.id, name: user.name },
      process.env.JWT_SECRET || 'tu_secreto_super_secreto',
      { expiresIn: '1h' }
    );
    res.json({
      message: 'Inicio de sesión exitoso.',
      token,
      user: { id: user.id, name: user.name, email: user.email }
    });
  } catch (error) {
    console.error('Error en el login:', error);
    res.status(500).json({ message: 'Error interno del servidor.' });
  }
});

// --- MIDDLEWARE PARA PROTEGER RUTAS ---
const authenticateToken = (req, res, next) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];
  if (token == null) return res.sendStatus(401);

  jwt.verify(token, process.env.JWT_SECRET || 'tu_secreto_super_secreto', (err, user) => {
    if (err) return res.sendStatus(403);
    req.user = user;
    next();
  });
};

// --- RUTAS DE PERFIL DE USUARIO (PROTEGIDAS) ---
app.get('/api/profile', authenticateToken, async (req, res) => {
  try {
    const [users] = await pool.query('SELECT id, name, email, phone, address FROM users WHERE id = ?', [req.user.userId]);
    if (users.length === 0) {
      return res.status(404).json({ message: 'Usuario no encontrado.' });
    }
    res.json(users[0]);
  } catch (error) {
    console.error('Error al obtener el perfil:', error);
    res.status(500).json({ message: 'Error interno del servidor.' });
  }
});

app.put('/api/profile', authenticateToken, async (req, res) => {
  const { name, email, phone, address } = req.body;
  try {
    await pool.query('UPDATE users SET name = ?, email = ?, phone = ?, address = ? WHERE id = ?', [name, email, phone, address, req.user.userId]);
    res.json({ message: 'Perfil actualizado exitosamente.' });
  } catch (error) {
    console.error('Error al actualizar el perfil:', error);
    res.status(500).json({ message: 'Error interno del servidor.' });
  }
});

// --- RUTAS DEL CARRITO (PROTEGIDAS) ---
app.get('/api/cart', authenticateToken, async (req, res) => {
  try {
    const [cartItems] = await pool.query(
      `SELECT p.id, p.name, p.price, p.image, ci.quantity 
       FROM cart_items ci 
       JOIN products p ON ci.product_id = p.id 
       WHERE ci.user_id = ?`,
      [req.user.userId]
    );
    res.json(cartItems);
  } catch (error) {
    res.status(500).json({ message: 'Error al obtener el carrito.' });
  }
});

app.post('/api/cart/add', authenticateToken, async (req, res) => {
  const { productId, quantity } = req.body;
  try {
    await pool.query(
      `INSERT INTO cart_items (user_id, product_id, quantity) 
       VALUES (?, ?, ?) 
       ON DUPLICATE KEY UPDATE quantity = quantity + VALUES(quantity)`,
      [req.user.userId, productId, quantity]
    );
    res.status(201).json({ message: 'Producto agregado al carrito.' });
  } catch (error) {
    res.status(500).json({ message: 'Error al agregar al carrito.' });
  }
});

app.put('/api/cart/update', authenticateToken, async (req, res) => {
  const { productId, quantity } = req.body;
  try {
    if (quantity <= 0) {
      await pool.query('DELETE FROM cart_items WHERE user_id = ? AND product_id = ?', [req.user.userId, productId]);
    } else {
      await pool.query('UPDATE cart_items SET quantity = ? WHERE user_id = ? AND product_id = ?', [quantity, req.user.userId, productId]);
    }
    res.json({ message: 'Carrito actualizado.' });
  } catch (error) {
    res.status(500).json({ message: 'Error al actualizar el carrito.' });
  }
});

app.delete('/api/cart/remove/:productId', authenticateToken, async (req, res) => {
  const { productId } = req.params;
  try {
    await pool.query('DELETE FROM cart_items WHERE user_id = ? AND product_id = ?', [req.user.userId, productId]);
    res.json({ message: 'Producto eliminado del carrito.' });
  } catch (error) {
    res.status(500).json({ message: 'Error al eliminar del carrito.' });
  }
});

// --- RUTAS DE PEDIDOS (PROTEGIDAS) ---
app.post('/api/orders/create', authenticateToken, async (req, res) => {
  const userId = req.user.userId;
  const { shippingDetails, paymentDetails, couponCode, subtotal, discount, iva } = req.body;
  const connection = await pool.getConnection();

  try {
    await connection.beginTransaction();

    // 1. Obtener el carrito del usuario (ahora incluyendo datos de pasteles personalizados)
    const [cartItems] = await connection.query(
      `SELECT 
         ci.product_id, 
         ci.quantity, 
         ci.is_custom,
         ci.custom_name,
         ci.custom_description,
         ci.image,
         COALESCE(p.price, ci.custom_price) as price
       FROM cart_items ci
       LEFT JOIN products p ON ci.product_id = p.id
       WHERE ci.user_id = ?`, [userId]);
    if (cartItems.length === 0) {
      return res.status(400).json({ message: 'El carrito está vacío.' });
    }

    // Usamos los totales calculados desde el frontend para asegurar consistencia
    const finalTotal = (subtotal || 0) - (discount || 0) + (iva || 0);

    const [orderResult] = await connection.query(
      `INSERT INTO orders (user_id, total, shipping_address, shipping_phone, payment_id, payment_status, coupon_code, discount_amount, subtotal, iva) 
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        userId,
        finalTotal,
        shippingDetails ? shippingDetails.address : null,
        shippingDetails ? shippingDetails.phone : null,
        paymentDetails ? paymentDetails.id : 'simulated',
        paymentDetails ? paymentDetails.status : 'COMPLETED',
        couponCode,
        discount,
        subtotal,
        iva
      ]
    );
    const orderId = orderResult.insertId;

    // 3. Mover los artículos del carrito a los artículos del pedido
    const orderItemsData = cartItems.map(item => [
      orderId,
      item.product_id,
      item.quantity,
      item.price,
      item.is_custom,
      item.custom_name,
      item.custom_description,
      item.image
    ]);
    await connection.query('INSERT INTO order_items (order_id, product_id, quantity, price_at_purchase, is_custom, custom_name, custom_description, image) VALUES ?', [orderItemsData]);

    await connection.query('DELETE FROM cart_items WHERE user_id = ?', [userId]);

    await connection.commit();
    res.status(201).json({ message: 'Pedido realizado con éxito.', orderId });

  } catch (error) {
    await connection.rollback();
    console.error('Error al crear el pedido:', error);
    res.status(500).json({ message: 'Error al procesar el pedido.' });
  } finally {
    connection.release();
  }
});

app.get('/api/orders', authenticateToken, async (req, res) => {
  const userId = req.user.userId;
  try {
    const [orders] = await pool.query('SELECT id, total, status, DATE_FORMAT(created_at, "%d/%m/%Y") as date FROM orders WHERE user_id = ? ORDER BY created_at DESC', [userId]);
    res.json(orders);
  } catch (error) {
    res.status(500).json({ message: 'Error al obtener historial de pedidos.' });
  }
});

app.get('/api/orders/:orderId', authenticateToken, async (req, res) => {
  const { orderId } = req.params;
  const userId = req.user.userId;
  try {
    const [order] = await pool.query('SELECT * FROM orders WHERE id = ? AND user_id = ?', [orderId, userId]);
    if (order.length === 0) {
      return res.status(404).json({ message: 'Pedido no encontrado o no te pertenece.' });
    }
    const [items] = await pool.query('SELECT p.name, p.image, oi.quantity, oi.price_at_purchase FROM order_items oi JOIN products p ON oi.product_id = p.id WHERE oi.order_id = ?', [orderId]);
    res.json({ order: order[0], items });
  } catch (error) {
    res.status(500).json({ message: 'Error al obtener los detalles del pedido.' });
  }
});

// --- RUTAS DE RESEÑAS (PROTEGIDAS) ---
app.get('/api/products/:productId/reviews', async (req, res) => {
  const { productId } = req.params;
  try {
    const [reviews] = await pool.query(
      'SELECT r.id, r.rating, r.comment, DATE_FORMAT(r.created_at, "%d/%m/%Y") as date, u.name as author FROM reviews r JOIN users u ON r.user_id = u.id WHERE r.product_id = ? ORDER BY r.created_at DESC',
      [productId]
    );
    res.json(reviews);
  } catch (error) {
    res.status(500).json({ message: 'Error interno del servidor.' });
  }
});

app.post('/api/products/:productId/reviews', authenticateToken, async (req, res) => {
  const { productId } = req.params;
  const { rating, comment } = req.body;
  const userId = req.user.userId;

  if (!rating || !comment) {
    return res.status(400).json({ message: 'La calificación y el comentario son requeridos.' });
  }

  try {
    await pool.query('INSERT INTO reviews (product_id, user_id, rating, comment) VALUES (?, ?, ?, ?)', [productId, userId, rating, comment]);
    res.status(201).json({ message: 'Reseña agregada exitosamente.' });
  } catch (error) {
    res.status(500).json({ message: 'Error interno del servidor.' });
  }
});

// 6. Iniciar el servidor
app.listen(PORT, () => {
  console.log(`Servidor corriendo en http://localhost:${PORT}`);
  console.log('Conectado a la base de datos:', process.env.DB_DATABASE);
});