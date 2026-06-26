import React, { useState, useContext } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { ShoppingBag, CreditCard, ChevronRight, Mail, Phone, MapPin, User, RefreshCw, CheckCircle2 } from 'lucide-react';
import { CartContext } from '../context/CartContext';
import { AuthContext } from '../context/AuthContext';

const Checkout = () => {
  const { cartItems, cartTotal, clearCart } = useContext(CartContext);
  const { token, user } = useContext(AuthContext);
  const navigate = useNavigate();

  // Formulario
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');
  const [email, setEmail] = useState(user?.email || '');

  // Estados del proceso
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [createdOrder, setCreatedOrder] = useState(null); // Almacena { orderId, paymentUrl }

  const handlePlaceOrder = async (e) => {
    e.preventDefault();
    if (cartItems.length === 0) {
      setError('Tu carrito está vacío. Agrega productos antes de pagar.');
      return;
    }

    if (!name || !phone || !address || !email) {
      setError('Por favor, completa todos los campos del formulario.');
      return;
    }

    setError('');
    setLoading(true);

    try {
      // Mapear los items en el formato esperado por el backend
      // El backend espera: items: [{ id: "...", quantity: X, unit_price: Y }]
      const itemsPayload = cartItems.map((item) => ({
        id: item.id,
        quantity: item.quantity,
        unit_price: item.price,
      }));

      const response = await fetch('http://localhost:3000/api/checkout/create_form_token', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify({
          items: itemsPayload,
          payer: {
            name,
            email,
          },
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Error al procesar la orden de pago');
      }

      // data es del tipo { paymentUrl, orderId }
      setCreatedOrder({
        orderId: data.orderId,
        paymentUrl: data.paymentUrl,
      });

      // Abrir la pasarela de Izipay en una pestaña nueva
      window.open(data.paymentUrl, '_blank');

      // Limpiar el carrito de compras del cliente
      clearCart();
    } catch (err) {
      console.error('Error during checkout processing:', err);
      setError(err.message || 'Error de conexión con la pasarela de pago.');
    } finally {
      setLoading(false);
    }
  };

  if (createdOrder) {
    return (
      <div className="checkout-success-view animate-fade-in">
        <div className="success-content-card glass-effect">
          <CheckCircle2 size={72} className="success-check-icon" />
          <h2>¡Orden Generada Exitosamente!</h2>
          <p className="order-id-label">Orden ID: <strong>#{createdOrder.orderId}</strong></p>
          
          <div className="izipay-instruction-box">
            <p className="izipay-instruction-text">
              Hemos abierto el portal seguro de pagos de <strong>Izipay</strong> en una pestaña nueva para que completes tu compra.
            </p>
            <p className="izipay-warning-text">
              Si el portal de pago no se abrió automáticamente o lo cerraste por error, haz clic en el botón de abajo para reabrirlo:
            </p>
            <a 
              href={createdOrder.paymentUrl} 
              target="_blank" 
              rel="noopener noreferrer" 
              className="btn-primary btn-reopen-izipay"
            >
              💳 Ir a pagar con Izipay
            </a>
          </div>

          <p className="post-payment-text">
            Una vez realizado tu pago, puedes cerrar esa ventana y ver el estado de tu orden en tu historial de compras.
          </p>

          <div className="success-actions">
            <Link to="/orders" className="btn-secondary">
              Ver Mis Pedidos
            </Link>
            <Link to="/" className="btn-primary">
              Seguir Comprando
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="checkout-page animate-fade-in">
      <div className="checkout-container">
        <div className="section-header">
          <h1 className="section-title">Confirmar Pedido</h1>
          <div className="section-line"></div>
        </div>

        {error && <div className="checkout-error-banner">⚠️ {error}</div>}

        <div className="checkout-grid">
          {/* Formulario de Envío */}
          <div className="checkout-form-col">
            <form onSubmit={handlePlaceOrder} className="checkout-shipping-form glass-effect">
              <h3>Datos de Envío y Facturación</h3>
              <p className="form-subtitle">Toda la información del destinatario para la entrega express.</p>

              <div className="input-group-checkout">
                <label htmlFor="fullName">Nombre Completo</label>
                <div className="checkout-input-wrapper">
                  <User size={16} className="checkout-icon" />
                  <input
                    id="fullName"
                    type="text"
                    placeholder="Juan Pérez"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="form-input"
                    required
                  />
                </div>
              </div>

              <div className="input-group-checkout">
                <label htmlFor="emailAddress">Correo Electrónico</label>
                <div className="checkout-input-wrapper">
                  <Mail size={16} className="checkout-icon" />
                  <input
                    id="emailAddress"
                    type="email"
                    placeholder="juan.perez@correo.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="form-input"
                    required
                  />
                </div>
              </div>

              <div className="input-group-checkout">
                <label htmlFor="phoneNumber">Teléfono / Celular</label>
                <div className="checkout-input-wrapper">
                  <Phone size={16} className="checkout-icon" />
                  <input
                    id="phoneNumber"
                    type="tel"
                    placeholder="987654321"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className="form-input"
                    required
                  />
                </div>
              </div>

              <div className="input-group-checkout">
                <label htmlFor="shippingAddress">Dirección de Entrega</label>
                <div className="checkout-input-wrapper">
                  <MapPin size={16} className="checkout-icon" />
                  <input
                    id="shippingAddress"
                    type="text"
                    placeholder="Av. Javier Prado Este 1234, San Isidro, Lima"
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    className="form-input"
                    required
                  />
                </div>
              </div>

              <button type="submit" className="btn-primary btn-submit-checkout" disabled={loading}>
                {loading ? (
                  <>
                    <RefreshCw size={18} className="spinner" />
                    <span>Procesando pago...</span>
                  </>
                ) : (
                  <>
                    <CreditCard size={18} />
                    <span>Confirmar y Pagar (Izipay)</span>
                  </>
                )}
              </button>
            </form>
          </div>

          {/* Resumen de Compra */}
          <div className="checkout-summary-col">
            <div className="checkout-summary-card glass-effect">
              <h3>Resumen de Compra</h3>
              
              {cartItems.length === 0 ? (
                <div className="summary-empty">
                  <p>No hay artículos en tu carrito.</p>
                  <Link to="/" className="btn-secondary" style={{ marginTop: '15px' }}>Ver Catálogo</Link>
                </div>
              ) : (
                <>
                  <div className="summary-items-list">
                    {cartItems.map((item) => (
                      <div key={`${item.id}-${item.selectedSize}`} className="summary-item-row">
                        <div className="summary-item-img-wrapper">
                          <img src={item.imageUrl} alt={item.name} />
                        </div>
                        <div className="summary-item-details">
                          <h4>{item.name}</h4>
                          <p>Talla: <strong>{item.selectedSize}</strong> x{item.quantity}</p>
                        </div>
                        <span className="summary-item-price">S/ {(item.price * item.quantity).toFixed(2)}</span>
                      </div>
                    ))}
                  </div>

                  <hr className="summary-divider" />

                  <div className="summary-totals">
                    <div className="summary-total-row">
                      <span>Subtotal:</span>
                      <span>S/ {cartTotal.toFixed(2)}</span>
                    </div>
                    <div className="summary-total-row">
                      <span>Envío:</span>
                      <span className="shipping-cost">Gratis</span>
                    </div>
                    <hr />
                    <div className="summary-total-row final-total">
                      <span>Total a Pagar:</span>
                      <span>S/ {cartTotal.toFixed(2)}</span>
                    </div>
                  </div>

                  <div className="izipay-badge-box">
                    <p>🔒 Transacción segura encriptada. Serás redirigido a la pasarela oficial de Izipay para ingresar los datos de tu tarjeta.</p>
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Checkout;
