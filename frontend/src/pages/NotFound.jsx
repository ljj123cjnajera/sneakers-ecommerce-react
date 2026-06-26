import React from 'react';
import { Link } from 'react-router-dom';
import { ShoppingBag, ArrowLeft } from 'lucide-react';

const NotFound = () => {
  return (
    <div className="auth-page animate-fade-in" style={{ paddingBottom: '100px' }}>
      <div className="auth-card glass-effect" style={{ maxWidth: '500px', textAlign: 'center', padding: '50px 30px' }}>
        
        {/* Zapatilla Flotante animada */}
        <div style={{ fontSize: '5rem', marginBottom: '20px', display: 'inline-block', animation: 'floatShoes 4s ease-in-out infinite' }}>
          👟
        </div>
        
        <h1 className="gradient-orange-text" style={{ fontSize: '4.5rem', fontWeight: '800', lineHeight: '1', margin: '10px 0' }}>
          404
        </h1>
        
        <h2 style={{ fontSize: '1.5rem', fontWeight: '700', color: '#fff', marginBottom: '15px' }}>
          Página No Encontrada
        </h2>
        
        <p style={{ color: 'var(--text-secondary)', fontSize: '0.95rem', lineHeight: '1.6', marginBottom: '30px' }}>
          Parece que te has desviado del camino. La zapatilla o sección que estás buscando no se encuentra disponible en nuestro stock actual.
        </p>

        <div style={{ display: 'flex', gap: '15px', justifyContent: 'center' }}>
          <Link to="/" className="btn-primary" style={{ padding: '12px 24px', textDecoration: 'none' }}>
            <ArrowLeft size={16} />
            <span>Volver al Catálogo</span>
          </Link>
        </div>

        {/* Estilo local para animación */}
        <style>{`
          @keyframes floatShoes {
            0%, 100% { transform: translateY(0) rotate(0deg); }
            50% { transform: translateY(-15px) rotate(-8deg); }
          }
        `}</style>
      </div>
    </div>
  );
};

export default NotFound;
