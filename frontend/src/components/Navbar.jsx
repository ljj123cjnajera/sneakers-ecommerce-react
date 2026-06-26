import React, { useContext, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ShoppingBag, User, LogOut, Menu, X, Receipt, Settings } from 'lucide-react';
import { AuthContext } from '../context/AuthContext';
import { CartContext } from '../context/CartContext';

const Navbar = ({ onCartClick }) => {
  const { user, logout } = useContext(AuthContext);
  const { cartCount } = useContext(CartContext);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/');
    setMobileMenuOpen(false);
  };

  return (
    <nav className="navbar glass-effect">
      <div className="navbar-container">
        {/* Logo */}
        <Link to="/" className="navbar-logo" onClick={() => setMobileMenuOpen(false)}>
          <span className="logo-accent">SNEAKERS</span>SHOP
        </Link>

        {/* Desktop Navigation Links */}
        <div className="navbar-links">
          <Link to="/" className="nav-link">Catálogo</Link>
          {user && (
            <>
              <Link to="/orders" className="nav-link">
                <Receipt size={18} /> Mis Pedidos
              </Link>
              {user.role === 'ADMIN' && (
                <Link to="/admin" className="nav-link" style={{ color: 'var(--accent-orange)' }}>
                  <Settings size={18} /> Panel Admin
                </Link>
              )}
            </>
          )}
        </div>

        {/* Actions (Cart & Auth) */}
        <div className="navbar-actions">
          <button className="cart-trigger" onClick={onCartClick} aria-label="Abrir carrito">
            <ShoppingBag size={22} />
            {cartCount > 0 && <span className="cart-badge-count">{cartCount}</span>}
          </button>

          {user ? (
            <div className="user-profile-menu">
              <span className="user-welcome">
                Hola, <strong style={{ color: '#fff' }}>{user.email.split('@')[0]}</strong>
                <span className={`role-badge ${user.role.toLowerCase()}`}>
                  {user.role === 'ADMIN' ? 'Admin' : 'Cliente'}
                </span>
              </span>
              <button className="btn-logout" onClick={handleLogout} title="Cerrar Sesión">
                <LogOut size={18} />
              </button>
            </div>
          ) : (
            <Link to="/login" className="btn-login-nav">
              <User size={18} />
              <span>Iniciar Sesión</span>
            </Link>
          )}

          {/* Hamburger Menu (Mobile) */}
          <button 
            className="mobile-menu-toggle" 
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            aria-label="Menú"
          >
            {mobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer Navigation */}
      {mobileMenuOpen && (
        <div className="mobile-drawer glass-effect">
          <Link to="/" className="mobile-nav-link" onClick={() => setMobileMenuOpen(false)}>Catálogo</Link>
          {user && (
            <>
              <Link to="/orders" className="mobile-nav-link" onClick={() => setMobileMenuOpen(false)}>
                Mis Pedidos
              </Link>
              {user.role === 'ADMIN' && (
                <Link to="/admin" className="mobile-nav-link" style={{ color: 'var(--accent-orange)' }} onClick={() => setMobileMenuOpen(false)}>
                  Panel Admin
                </Link>
              )}
            </>
          )}
          <hr className="drawer-divider" />
          {user ? (
            <div className="mobile-user-info">
              <span className="mobile-username">
                {user.email}
                <span className={`role-badge ${user.role.toLowerCase()}`} style={{ marginLeft: '10px' }}>
                  {user.role === 'ADMIN' ? 'Admin' : 'Cliente'}
                </span>
              </span>
              <button className="btn-logout-mobile" onClick={handleLogout}>
                <LogOut size={18} /> Cerrar Sesión
              </button>
            </div>
          ) : (
            <Link to="/login" className="btn-login-mobile" onClick={() => setMobileMenuOpen(false)}>
              <User size={18} /> Iniciar Sesión
            </Link>
          )}
        </div>
      )}
    </nav>
  );
};

export default Navbar;
