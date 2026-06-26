import React, { useContext } from 'react';
import { useNavigate } from 'react-router-dom';
import { X, Trash2, Plus, Minus, ShoppingBag } from 'lucide-react';
import { CartContext } from '../context/CartContext';

const CartDrawer = ({ isOpen, onClose }) => {
  const { cartItems, updateQuantity, removeFromCart, cartTotal } = useContext(CartContext);
  const navigate = useNavigate();

  if (!isOpen) return null;

  const handleCheckoutClick = () => {
    onClose();
    navigate('/checkout');
  };

  return (
    <div className="cart-overlay" onClick={onClose}>
      <div className="cart-drawer glass-effect" onClick={(e) => e.stopPropagation()}>
        {/* Header */}
        <div className="cart-drawer-header">
          <div className="cart-header-title">
            <ShoppingBag size={20} className="icon-orange" />
            <h3>Tu Carrito</h3>
          </div>
          <button className="btn-close-drawer" onClick={onClose} aria-label="Cerrar carrito">
            <X size={22} />
          </button>
        </div>

        {/* Items List */}
        <div className="cart-drawer-body">
          {cartItems.length === 0 ? (
            <div className="empty-cart-state">
              <ShoppingBag size={64} className="empty-icon" />
              <p>Tu carrito está vacío</p>
              <button className="btn-primary" style={{ marginTop: '20px' }} onClick={onClose}>
                Explorar Catálogo
              </button>
            </div>
          ) : (
            <div className="cart-items-list">
              {cartItems.map((item) => (
                <div key={`${item.id}-${item.selectedSize}`} className="cart-item-card">
                  <div className="cart-item-image-wrapper">
                    <img src={item.imageUrl} alt={item.name} className="cart-item-img" />
                  </div>
                  
                  <div className="cart-item-info">
                    <span className="cart-item-brand">{item.brand}</span>
                    <h4 className="cart-item-name">{item.name}</h4>
                    <span className="cart-item-size">Talla: <strong>{item.selectedSize}</strong></span>
                    
                    <div className="cart-item-price-quantity">
                      <span className="cart-item-price">S/ {(item.price * item.quantity).toFixed(2)}</span>
                      
                      <div className="quantity-controls">
                        <button 
                          className="btn-qty" 
                          onClick={() => updateQuantity(item.id, item.selectedSize, item.quantity - 1)}
                        >
                          <Minus size={14} />
                        </button>
                        <span className="qty-number">{item.quantity}</span>
                        <button 
                          className="btn-qty" 
                          onClick={() => updateQuantity(item.id, item.selectedSize, item.quantity + 1)}
                        >
                          <Plus size={14} />
                        </button>
                      </div>
                    </div>
                  </div>

                  <button 
                    className="btn-remove-item"
                    onClick={() => removeFromCart(item.id, item.selectedSize)}
                    title="Eliminar producto"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Footer / Total */}
        {cartItems.length > 0 && (
          <div className="cart-drawer-footer">
            <div className="cart-summary-row">
              <span>Total Estimado:</span>
              <span className="cart-total-amount">S/ {cartTotal.toFixed(2)}</span>
            </div>
            
            <button className="btn-primary btn-checkout-drawer" onClick={handleCheckoutClick}>
              Proceder al Pago
            </button>
            
            <button className="btn-secondary btn-continue-shopping" onClick={onClose}>
              Seguir Comprando
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default CartDrawer;
