// 1. Importar dependencias
require('dotenv').config(); // Carga las variables de entorno desde .env
const express = require('express');
const mysql = require('mysql2/promise');
const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const path = require('path'); // 1. Importar el módulo 'path'
const cors = require('cors');

// 2. Configuración inicial
const app = express();
const PORT = process.env.PORT || 3000;

// 3. Middlewares
app.use(cors()); // Permite peticiones desde tu frontend (Vue)
app.use(express.json()); // Permite al servidor entender JSON

// Middleware para servir archivos estáticos (imágenes, CSS, etc.)
// 2. Corregir la ruta para que apunte a la carpeta 'public' correcta
// Usamos path.join para construir la ruta de forma segura y salir de la carpeta 'backend'
// CORRECCIÓN: Apuntamos a la carpeta 'public' que está DENTRO de 'backend'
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
  try {
    // Usamos el pool para hacer una consulta a la tabla 'products'
    const [products] = await pool.query('SELECT id, name, description, price, image, stock FROM products');
    
    // Enviamos los productos como respuesta en formato JSON
    res.json(products);
  } catch (error) {
    // Si algo sale mal, registramos el error y enviamos una respuesta de error
    console.error('Error al obtener productos de la base de datos:', error);
    res.status(500).json({ message: 'Error interno del servidor al obtener los productos.' });
  }
});

// Ruta para obtener productos DESTACADOS (ej. para la página de inicio)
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

// Ruta para BUSCAR productos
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
    // 1. Buscar al usuario por email
    const [users] = await pool.query('SELECT * FROM users WHERE email = ?', [email]);
    
    if (users.length === 0) {
      console.error(`Intento de login fallido: Usuario no encontrado con email: ${email}`);
      return res.status(401).json({ message: 'Credenciales inválidas.' });
    }

    const user = users[0];

    // 2. Comparar la contraseña de forma segura
    const isMatch = await bcrypt.compare(password, user.password);

    if (!isMatch) {
      console.error(`Intento de login fallido: Contraseña incorrecta para el usuario con email: ${email}`);
      return res.status(401).json({ message: 'Credenciales inválidas.' });
    }

    // 3. Crear y firmar el token JWT
    const token = jwt.sign(
      { userId: user.id, name: user.name },
      process.env.JWT_SECRET || 'tu_secreto_super_secreto', // Usa una variable de entorno para el secreto
      { expiresIn: '1h' } // El token expira en 1 hora
    );

    // 4. Enviar respuesta exitosa
    res.json({
      message: 'Inicio de sesión exitoso.',
      token,
      user: {
        id: user.id,
        name: user.name,
        email: user.email
      }
    });

  } catch (error) {
    console.error('Error en el login:', error);
    res.status(500).json({ message: 'Error interno del servidor.' });
  }
});

// --- MIDDLEWARE PARA PROTEGER RUTAS ---
const authenticateToken = (req, res, next) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1]; // Bearer TOKEN

  if (token == null) return res.sendStatus(401); // No hay token

  jwt.verify(token, process.env.JWT_SECRET || 'tu_secreto_super_secreto', (err, user) => {
    if (err) return res.sendStatus(403); // Token inválido
    req.user = user; // Guardamos la info del usuario del token en el request
    next();
  });
};

// --- RUTAS DE PERFIL DE USUARIO (PROTEGIDAS) ---

// Obtener el perfil del usuario actual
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

// Actualizar el perfil del usuario actual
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

// Obtener el carrito del usuario
app.get('/api/cart', authenticateToken, async (req, res) => {
  try {
    const userId = req.user.userId;
    const [cartItems] = await pool.query(
      `SELECT p.id, p.name, p.price, p.image, ci.quantity 
       FROM cart_items ci 
       JOIN products p ON ci.product_id = p.id 
       WHERE ci.user_id = ?`,
      [userId]
    );
    res.json(cartItems);
  } catch (error) {
    console.error('Error al obtener el carrito:', error);
    res.status(500).json({ message: 'Error al obtener el carrito.' });
  }
});

// Agregar un producto al carrito
app.post('/api/cart/add', authenticateToken, async (req, res) => {
  const { productId, quantity } = req.body;
  const userId = req.user.userId;
  try {
    // Usamos INSERT ... ON DUPLICATE KEY UPDATE para simplificar
    await pool.query(
      `INSERT INTO cart_items (user_id, product_id, quantity) 
       VALUES (?, ?, ?) 
       ON DUPLICATE KEY UPDATE quantity = quantity + VALUES(quantity)`,
      [userId, productId, quantity]
    );
    res.status(201).json({ message: 'Producto agregado al carrito.' });
  } catch (error) {
    console.error('Error al agregar al carrito:', error);
    res.status(500).json({ message: 'Error al agregar al carrito.' });
  }
});

// Actualizar la cantidad de un producto
app.put('/api/cart/update', authenticateToken, async (req, res) => {
  const { productId, quantity } = req.body;
  const userId = req.user.userId;
  try {
    if (quantity <= 0) {
      // Si la cantidad es 0 o menos, lo eliminamos
      await pool.query('DELETE FROM cart_items WHERE user_id = ? AND product_id = ?', [userId, productId]);
    } else {
      await pool.query(
        'UPDATE cart_items SET quantity = ? WHERE user_id = ? AND product_id = ?',
        [quantity, userId, productId]
      );
    }
    res.json({ message: 'Carrito actualizado.' });
  } catch (error) {
    console.error('Error al actualizar el carrito:', error);
    res.status(500).json({ message: 'Error al actualizar el carrito.' });
  }
});

// Eliminar un producto del carrito
app.delete('/api/cart/remove/:productId', authenticateToken, async (req, res) => {
  const { productId } = req.params;
  const userId = req.user.userId;
  try {
    await pool.query(
      'DELETE FROM cart_items WHERE user_id = ? AND product_id = ?',
      [userId, productId]
    );
    res.json({ message: 'Producto eliminado del carrito.' });
  } catch (error) {
    console.error('Error al eliminar del carrito:', error);
    res.status(500).json({ message: 'Error al eliminar del carrito.' });
  }
});

// --- RUTAS DE CUPONES ---

// Validar un cupón
app.post('/api/coupons/validate', authenticateToken, async (req, res) => {
  const { code } = req.body;
  if (!code) {
    return res.status(400).json({ message: 'El código del cupón es requerido.' });
  }
  try {
    const [coupons] = await pool.query(
      'SELECT * FROM coupons WHERE code = ? AND is_active = TRUE AND (expires_at IS NULL OR expires_at > NOW())',
      [code]
    );
    if (coupons.length === 0) {
      return res.status(404).json({ message: 'El cupón no es válido o ha expirado.' });
    }
    res.json(coupons[0]);
  } catch (error) {
    res.status(500).json({ message: 'Error al validar el cupón.' });
  }
});

// --- RUTAS DE PEDIDOS (PROTEGIDAS) ---

// Crear un nuevo pedido desde el carrito
app.post('/api/orders/create', authenticateToken, async (req, res) => {
  const userId = req.user.userId;
  const { shippingDetails, paymentDetails, couponCode } = req.body;
  const connection = await pool.getConnection(); // Usar una transacción

  try {
    await connection.beginTransaction();

    // 1. Obtener el carrito del usuario
    const [cartItems] = await connection.query('SELECT ci.product_id, ci.quantity, p.price FROM cart_items ci JOIN products p ON ci.product_id = p.id WHERE ci.user_id = ?', [userId]);

    if (cartItems.length === 0) {
      return res.status(400).json({ message: 'El carrito está vacío.' });
    }

    // 2. Calcular el subtotal y aplicar el descuento si existe un cupón
    const subtotal = cartItems.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    let discountAmount = 0;
    let finalTotal = subtotal;

    if (couponCode) {
      const [coupons] = await connection.query(
        'SELECT * FROM coupons WHERE code = ? AND is_active = TRUE AND (expires_at IS NULL OR expires_at > NOW())',
        [couponCode]
      );
      if (coupons.length > 0) {
        const coupon = coupons[0];
        if (coupon.discount_type === 'percentage') {
          discountAmount = (subtotal * coupon.value) / 100;
        } else { // 'fixed'
          discountAmount = coupon.value;
        }
        finalTotal = Math.max(0, subtotal - discountAmount);
      }
    }

    const [orderResult] = await connection.query(
      `INSERT INTO orders (user_id, total, shipping_address, shipping_phone, payment_id, payment_status, coupon_code, discount_amount) VALUES (?, ?, ?, ?, ?, ?, ?, ?)`, 
      [
        userId, 
        finalTotal, 
        shippingDetails.address, // Usamos directamente la propiedad 'address'
        shippingDetails.phone,   // Usamos directamente la propiedad 'phone'
        paymentDetails.id,
        paymentDetails.status,
        couponCode || null,
        discountAmount
      ]);
    const orderId = orderResult.insertId;

    // 3. Mover los artículos del carrito a los artículos del pedido
    const orderItemsData = cartItems.map(item => [orderId, item.product_id, item.quantity, item.price]);
    await connection.query('INSERT INTO order_items (order_id, product_id, quantity, price_at_purchase) VALUES ?', [orderItemsData]);

    // 4. Limpiar el carrito del usuario
    await connection.query('DELETE FROM cart_items WHERE user_id = ?', [userId]);

    await connection.commit(); // Confirmar la transacción
    res.status(201).json({ message: 'Pedido realizado con éxito.', orderId });

  } catch (error) {
    await connection.rollback(); // Revertir en caso de error
    console.error('Error al crear el pedido:', error);
    res.status(500).json({ message: 'Error al procesar el pedido.' });
  } finally {
    connection.release();
  }
});

// Obtener el historial de pedidos del usuario
app.get('/api/orders', authenticateToken, async (req, res) => {
  const userId = req.user.userId;
  const [orders] = await pool.query('SELECT id, total, status, DATE_FORMAT(created_at, "%d/%m/%Y") as date FROM orders WHERE user_id = ? ORDER BY created_at DESC', [userId]);
  res.json(orders);
});

// Obtener los detalles de un pedido específico
app.get('/api/orders/:orderId', authenticateToken, async (req, res) => {
  const { orderId } = req.params;
  const userId = req.user.userId; // CORRECCIÓN: Obtener userId correctamente del token

  try {
    // Primero, verificamos que el pedido pertenezca al usuario
    const [order] = await pool.query('SELECT * FROM orders WHERE id = ? AND user_id = ?', [orderId, userId]);
    if (order.length === 0) {
      return res.status(404).json({ message: 'Pedido no encontrado o no te pertenece.' });
    }

    // Si el pedido es válido, obtenemos sus productos
    const [items] = await pool.query('SELECT p.name, p.image, oi.quantity, oi.price_at_purchase FROM order_items oi JOIN products p ON oi.product_id = p.id WHERE oi.order_id = ?', [orderId]);
    res.json({ order: order[0], items });
  } catch (error) {
    console.error('Error al obtener detalles del pedido:', error);
    res.status(500).json({ message: 'Error al obtener los detalles del pedido.' });
  }
});

// --- RUTAS DE RESEÑAS (PROTEGIDAS) ---

// Obtener reseñas de un producto específico
app.get('/api/products/:productId/reviews', async (req, res) => {
  const { productId } = req.params;
  try {
    const [reviews] = await pool.query(
      'SELECT r.id, r.rating, r.comment, DATE_FORMAT(r.created_at, "%d/%m/%Y") as date, u.name as author FROM reviews r JOIN users u ON r.user_id = u.id WHERE r.product_id = ? ORDER BY r.created_at DESC',
      [productId]
    );
    res.json(reviews);
  } catch (error) {
    console.error('Error al obtener reseñas:', error);
    res.status(500).json({ message: 'Error interno del servidor.' });
  }
});

// Agregar una nueva reseña a un producto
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
    console.error('Error al agregar reseña:', error);
    res.status(500).json({ message: 'Error interno del servidor.' });
  }
});
// 6. Iniciar el servidor
app.listen(PORT, () => {
  console.log(`Servidor corriendo en http://localhost:${PORT}`);
  console.log('Conectado a la base de datos:', process.env.DB_DATABASE);
});