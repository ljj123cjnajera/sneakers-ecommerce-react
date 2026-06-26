import React from 'react';

const Footer = () => {
  return (
    <footer className="footer">
      <div className="footer-container">
        <div className="footer-brand">
          <h3 className="footer-logo"><span>SNEAKERS</span>SHOP</h3>
          <p className="footer-desc">
            La mejor selección de zapatillas premium, urbanas y deportivas del mercado. Estilo y rendimiento garantizados.
          </p>
        </div>
        
        <div className="footer-links-grid">
          <div className="footer-col">
            <h4>Tienda</h4>
            <ul>
              <li><a href="/">Nuevos Lanzamientos</a></li>
              <li><a href="/">Nike</a></li>
              <li><a href="/">Adidas</a></li>
              <li><a href="/">Jordan</a></li>
            </ul>
          </div>
          
          <div className="footer-col">
            <h4>Soporte</h4>
            <ul>
              <li><a href="/">Preguntas Frecuentes</a></li>
              <li><a href="/">Envíos y Entregas</a></li>
              <li><a href="/">Devoluciones</a></li>
              <li><a href="/">Contacto</a></li>
            </ul>
          </div>
          
          <div className="footer-col">
            <h4>Seguridad</h4>
            <p className="secure-badge">
              💳 Pago 100% Seguro integrado de forma nativa con tecnología de <strong>Izipay</strong>.
            </p>
          </div>
        </div>
      </div>
      
      <div className="footer-bottom">
        <p>&copy; {new Date().getFullYear()} Sneakers Shop Inc. Todos los derechos reservados.</p>
      </div>
    </footer>
  );
};

export default Footer;
