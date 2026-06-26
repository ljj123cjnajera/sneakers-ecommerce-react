import React, { useState, useEffect, useContext } from 'react';
import { Link } from 'react-router-dom';
import { Receipt, RefreshCw, AlertTriangle, ArrowRight, Package } from 'lucide-react';
import { AuthContext } from '../context/AuthContext';

const Orders = () => {
  const { token } = useContext(AuthContext);
  
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchOrders = async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await fetch('http://localhost:3000/api/orders/me', {
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      });

      if (!response.ok) {
        throw new Error('Error al cargar tu historial de pedidos');
      }

      const data = await response.json();
      setOrders(data);
    } catch (err) {
      console.error('Error fetching orders:', err);
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (token) {
      fetchOrders();
    }
  }, [token]);

  const formatDate = (dateString) => {
    const options = { year: 'numeric', month: 'long', day: 'numeric', hour: '2-digit', minute: '2-digit' };
    return new Date(dateString).toLocaleDateString('es-ES', options);
  };

  return (
    <div className="orders-page animate-fade-in">
      <div className="orders-container">
        <div className="section-header">
          <div className="title-with-btn">
            <h1 className="section-title">Mis Pedidos</h1>
            <button className="btn-secondary btn-refresh-orders" onClick={fetchOrders} title="Actualizar pedidos">
              <RefreshCw size={16} />
              <span>Actualizar Estado</span>
            </button>
          </div>
          <div className="section-line"></div>
        </div>

        {loading ? (
          <div className="loading-container" style={{ minHeight: '50vh' }}>
            <RefreshCw size={40} className="spinner" />
            <p>Cargando historial de pedidos...</p>
          </div>
        ) : error ? (
          <div className="error-container" style={{ minHeight: '50vh' }}>
            <AlertTriangle size={36} style={{ color: 'var(--color-error)' }} />
            <p className="error-message">⚠️ Error: {error}</p>
            <button className="btn-primary" onClick={fetchOrders}>Reintentar</button>
          </div>
        ) : orders.length === 0 ? (
          <div className="no-orders-state glass-effect">
            <Package size={64} className="no-orders-icon" />
            <h3>Aún no tienes pedidos registrados</h3>
            <p>Explora nuestro catálogo de zapatillas y realiza tu primera compra segura con Izipay.</p>
            <Link to="/" className="btn-primary">
              Ir al Catálogo <ArrowRight size={16} />
            </Link>
          </div>
        ) : (
          <div className="orders-list">
            {orders.map((order) => {
              const statusIsPaid = order.status === 'PAID';
              
              return (
                <div key={order.id} className="order-group-card glass-effect">
                  {/* Card Header */}
                  <div className="order-card-header">
                    <div className="order-header-info">
                      <span className="order-number-label">Pedido #{order.id}</span>
                      <span className="order-date">{formatDate(order.created_at)}</span>
                    </div>

                    <div className="order-header-status-price">
                      <span className={`order-status-badge ${statusIsPaid ? 'paid' : 'pending'}`}>
                        {statusIsPaid ? '● PAGADO' : '● PENDIENTE'}
                      </span>
                      <span className="order-total-price">S/ {parseFloat(order.total).toFixed(2)}</span>
                    </div>
                  </div>

                  {/* Card Body (Items) */}
                  <div className="order-card-body">
                    {order.items && order.items.map((item) => (
                      <div key={item.id} className="order-item-row">
                        <div className="order-item-img-wrapper">
                          {item.product_image ? (
                            <img src={item.product_image} alt={item.product_name} />
                          ) : (
                            <div className="no-img-placeholder">👟</div>
                          )}
                        </div>
                        <div className="order-item-details">
                          <h4>{item.product_name}</h4>
                          <p>Precio Unitario: S/ {parseFloat(item.price).toFixed(2)}</p>
                        </div>
                        <div className="order-item-qty-total">
                          <span className="order-item-qty">Cant: <strong>{item.quantity}</strong></span>
                          <span className="order-item-subtotal">S/ {(parseFloat(item.price) * item.quantity).toFixed(2)}</span>
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* Pedido pendiente aviso */}
                  {!statusIsPaid && (
                    <div className="order-card-footer-warning">
                      <p>
                        ⚠️ Este pedido se encuentra <strong>pendiente de pago</strong>. Si ya completaste la transacción en la ventana de Izipay, haz clic en el botón <strong>"Actualizar Estado"</strong> de arriba para validar tu pago.
                      </p>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};

export default Orders;
