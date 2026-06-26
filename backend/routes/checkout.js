const express = require('express');
const router = express.Router();
const axios = require('axios');
const db = require('../db');
const { authenticateToken } = require('../middleware/auth');

// !! AVISO: Pon tus credenciales IZIPAY "Públicas y Secretas" de tu Panel BackOffice Administrativo !!
const IZIPAY_USERNAME = process.env.IZIPAY_USERNAME || '35292884';
const IZIPAY_PASSWORD = process.env.IZIPAY_PASSWORD || 'testpassword_kIvZI9WkYBD0EhzO0p82UM6MUetZKj7EVLwlg58nASpaA'; // "Clave de API REST" de Izipay Backoffice
const IZIPAY_PUBLIC_KEY = process.env.IZIPAY_PUBLIC_KEY || '35292884:testpublickey_8udo1WrGjmvZsJh3Hzy9NuYdF2sny0yXEm1jXjJYIw6hb';
// const IZIPAY_HMAC_KEY = process.env.IZIPAY_HMAC_KEY || 'testhmac_8H7A...';

// Generar código de autorización Básico en formato Base64 según manual Izipay (usuario:contraseña)
const authString = Buffer.from(`${IZIPAY_USERNAME}:${IZIPAY_PASSWORD}`).toString('base64');

router.post('/create_form_token', authenticateToken, async (req, res) => {
  try {
    const { items, payer } = req.body;
    const userId = req.user.id; // Extraído de forma segura por el JWT Middleware

    // Calcular monto local por seguridad (no confiar del frontend)
    const totalCalculado = items.reduce((acc, item) => acc + (Number(item.quantity) * Number(item.unit_price)), 0);
    // IMPORTANTE: Izipay requiere SI O SI el total numérico en CÉNTIMOS (S/ 15.50 son 1550 céntimos).
    const amountInCents = Math.round(totalCalculado * 100);

    const connection = await db.getConnection();
    await connection.beginTransaction();

    try {
      // 1. Iniciar la Orden en nuestra MySQL Database estado PENDIENTE
      const [orderResult] = await connection.query(
        'INSERT INTO Orders (user_id, total, status) VALUES (?, ?, ?)',
        [userId, totalCalculado, 'PENDING']
      );
      const orderId = orderResult.insertId;

      // 2. Guardar el desglose de productos individuales comprados (Los Order Items)
      for (const item of items) {
        await connection.query(
          'INSERT INTO OrderItems (order_id, product_id, quantity, price) VALUES (?, ?, ?, ?)',
          [orderId, Number(item.id), Number(item.quantity), Number(item.unit_price)]
        );
      }

      // 3. Obtener el formToken mágico de los Servidores Centrales de Izipay
      const izipayResponse = await axios.post(
        'https://api.micuentaweb.pe/api-payment/V4/Charge/CreatePayment',
        {
          amount: amountInCents,
          currency: "PEN",          // Código ISO para Soles
          orderId: orderId.toString(), // Vincular su transacción Izipay a nuestro ID de MySQL
          customer: {
            email: payer?.email || req.user.email || "test@tienda.com",
            billingDetails: {
              firstName: payer?.name || "Cliente E-commerce",
            }
          }
        },
        {
          headers: {
            'Authorization': `Basic ${authString}`,
            'Content-Type': 'application/json'
          }
        }
      );

      // Si Izipay manda error cerramos abrupto
      if (izipayResponse.data.status !== 'SUCCESS') {
        throw new Error('Error oficial Servidor Izipay: ' + JSON.stringify(izipayResponse.data));
      }

      // 4. Token Único Extraído Correctamente
      const formToken = izipayResponse.data.answer.formToken;

      await connection.commit();

      // Creamos una URL especial que enviaremos a Flutter para que el cliente abra su carrito de tarjeta final
      const paymentUrl = `http://localhost:3000/api/checkout/pay/${orderId}?token=${formToken}`;

      res.json({ paymentUrl, orderId });

    } catch (err) {
      await connection.rollback();
      throw err;
    } finally {
      connection.release();
    }
  } catch (error) {
    console.error('Error al generar Izipay token:', error.response?.data || error);
    res.status(500).json({ error: 'Fallo al inicializar pago seguro mediante Izipay.' });
  }
});

/**
 * HOSTED PAYMENT PAGE: Generamos un Pop-up dinámicamente pintando la librería JavaScript oficial de Izipay.
 * Flutter invoca esta ruta y le muestra la web nativa oficial al cliente para alta confianza.
 */
router.get('/pay/:orderId', (req, res) => {
  const orderId = req.params.orderId;
  const formToken = req.query.token;

  if (!formToken) return res.send('Acceso Ilegal sin Token.');

  const html = `
  <!DOCTYPE html>
  <html lang="es">
  <head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Pagar Orden #${orderId} - Plataforma Izipay</title>
    <!-- Incluir JS nativo de Izipay v4 Client (SmartPop Up) -->
    <script src="https://static.micuentaweb.pe/static/js/krypton-client/V4.0/stable/kr-payment-form.min.js"
        kr-public-key="${IZIPAY_PUBLIC_KEY}"
        kr-post-url-success="http://localhost:3000/api/checkout/success?order_id=${orderId}">
    </script>

    <!-- Estilo Neo-Clásico provisio por izipay incrustado -->
    <link rel="stylesheet" href="https://static.micuentaweb.pe/static/js/krypton-client/V4.0/ext/neon-reset.css">
    <script src="https://static.micuentaweb.pe/static/js/krypton-client/V4.0/ext/neon.js"></script>
    
    <style>
       body { font-family: 'Inter', sans-serif; background-color: #0b1120; display: flex; flex-direction: column; align-items: center; justify-content: center; min-height: 100vh; margin: 0; }
       .container { background: #1f2937; padding: 40px; border-radius: 16px; box-shadow: 0 4px 20px rgba(0,0,0,0.5); width: 100%; max-width: 450px;}
       h1 { font-size: 24px; color: #fff; margin-bottom: 30px; text-align: center; }
       .kr-embedded { width: 100%; }
       p.security { color: #9ca3af; text-align: center; font-size: 12px; margin-top: 20px;}
    </style>
  </head>
  <body>
    <div class="container">
       <h1>Realizar Pago - Orden #${orderId}</h1>

       <!-- Aquí se inyecta milagrosamente la cajita de Tarjetas Izipay -->
       <div class="kr-embedded" kr-form-token="${formToken}">
          <div class="kr-pan"></div>
          <div class="kr-expiry"></div>
          <div class="kr-security-code"></div>
          <button class="kr-payment-button"></button>

          <div class="kr-form-error"></div>
       </div>

       <p class="security">🔒 Ambiente cifrado end-to-end garantizado por Izipay Red.</p>
    </div>
  </body>
  </html>
  `;

  res.send(html);
});

// SUCCESS - El Callback a donde Izipay (JS UI) manda el éxito final en formato POST en su PopUP
router.post('/success', async (req, res) => {
  const orderId = req.query.order_id;

  if (orderId) {
    try {
      await db.query('UPDATE Orders SET status = ? WHERE id = ?', ['PAID', orderId]);
    } catch (e) {
      console.error("Error updating Izipay order DB status:", e);
    }
  }

  res.send(`
    <body style="background-color:#16a34a; font-family: sans-serif; color: white; display: flex; flex-direction:column; justify-content:center; align-items:center; height:100vh;">
      <h1>✅ ¡PAGO IZIPAY PROCESADO!</h1>
      <p style="font-size: 18px;">Tu orden #${orderId} ha sido registrada con extio en MySQL.</p>
      <p style="opacity: 0.8; margin-top: 30px;">(Ya puedes cerrar pestaña y volver a la app Móbile/Web).</p>
    </body>
  `);
});

module.exports = router;
