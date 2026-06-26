import React, { useState, useEffect, useContext } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { ShoppingBag, ArrowLeft, RefreshCw, Check } from 'lucide-react';
import { CartContext } from '../context/CartContext';

const ProductDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { addToCart } = useContext(CartContext);

  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  
  const [selectedSize, setSelectedSize] = useState('');
  const [selectedColor, setSelectedColor] = useState('');
  const [activeImage, setActiveImage] = useState('');
  const [addedFeedback, setAddedFeedback] = useState(false);
  const [validationError, setValidationError] = useState('');

  useEffect(() => {
    const fetchProduct = async () => {
      try {
        const response = await fetch('http://localhost:3000/api/products');
        if (!response.ok) {
          throw new Error('No se pudo cargar la información del producto');
        }
        const data = await response.json();
        
        // Buscar el producto por ID en la lista general
        const foundProduct = data.find((p) => p.id === id);
        if (!foundProduct) {
          throw new Error('Zapatilla no encontrada en el catálogo');
        }
        
        setProduct(foundProduct);
        setActiveImage(foundProduct.imageUrl);
      } catch (err) {
        console.error('Error fetching product detail:', err);
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchProduct();
  }, [id]);

  if (loading) {
    return (
      <div className="loading-container" style={{ minHeight: '80vh' }}>
        <RefreshCw size={40} className="spinner" />
        <p>Cargando ficha de zapatilla...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="error-container" style={{ minHeight: '80vh' }}>
        <p className="error-message">⚠️ {error}</p>
        <Link to="/" className="btn-primary">
          <ArrowLeft size={16} /> Volver al catálogo
        </Link>
      </div>
    );
  }

  // Mapa de Colores Comunes para traducción en español
  const colorMap = {
    '#000000': 'Negro',
    '#FFFFFF': 'Blanco',
    '#FF0000': 'Rojo',
    '#3b82f6': 'Azul',
    '#ff6b00': 'Naranja',
    '#FFD700': 'Dorado',
    '#8B4513': 'Marrón',
    '#c0c0c0': 'Plateado',
    '#000080': 'Azul Marino',
    '#A52A2A': 'Marrón Cuero'
  };
  const getColorName = (hex) => colorMap[hex.toUpperCase()] || colorMap[hex.toLowerCase()] || hex;

  // Buscar las tallas en las opciones de producto
  // Las opciones se guardan como: [{"name": "Talla US", "type": "text", "values": ["7", "7.5", ...]}]
  const sizeOption = product.options.find(
    (opt) => opt.type === 'text' || opt.name.toLowerCase().includes('talla')
  );
  const sizes = sizeOption ? sizeOption.values : [];

  // Buscar colores en las opciones de producto
  const colorOption = product.options.find(
    (opt) => opt.type === 'color' || opt.name.toLowerCase().includes('color')
  );
  const colors = colorOption ? colorOption.values : [];

  const handleAddToCart = () => {
    if (sizes.length > 0 && !selectedSize) {
      setValidationError('Por favor, selecciona una talla antes de agregar.');
      return;
    }
    
    setValidationError('');
    
    const formattedSize = selectedSize ? `${selectedSize}` : 'Única';
    
    addToCart(product, formattedSize);
    
    // Feedback visual
    setAddedFeedback(true);
    setTimeout(() => {
      setAddedFeedback(false);
    }, 2000);
  };

  return (
    <div className="detail-page animate-fade-in">
      <div className="detail-container">
        {/* Back Link */}
        <Link to="/" className="btn-back">
          <ArrowLeft size={18} />
          <span>Volver al Catálogo</span>
        </Link>

        <div className="product-detail-grid">
          {/* Visual Column */}
          <div className="product-visual-col">
            <div className="main-image-wrapper glass-effect">
              <img src={activeImage} alt={product.name} className="main-detail-img" />
            </div>

            {/* Galería secundaria */}
            {product.gallery_urls && product.gallery_urls.length > 0 && (
              <div className="gallery-thumbnails">
                <div 
                  className={`thumbnail-card glass-effect ${activeImage === product.imageUrl ? 'active' : ''}`}
                  onClick={() => setActiveImage(product.imageUrl)}
                >
                  <img src={product.imageUrl} alt="Principal" />
                </div>
                {product.gallery_urls.map((url, index) => (
                  <div 
                    key={index} 
                    className={`thumbnail-card glass-effect ${activeImage === url ? 'active' : ''}`}
                    onClick={() => setActiveImage(url)}
                  >
                    <img src={url} alt={`Thumbnail ${index + 1}`} />
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Info Column */}
          <div className="product-info-col">
            <span className="info-brand">{product.brand}</span>
            <h1 className="info-title">{product.name}</h1>
            <span className="info-category-badge">{product.category}</span>

            {/* Precios */}
            <div className="info-price-row">
              {product.old_price && parseFloat(product.old_price) > parseFloat(product.price) && (
                <span className="info-price-old">S/ {parseFloat(product.old_price).toFixed(2)}</span>
              )}
              <span className="info-price-current">S/ {parseFloat(product.price).toFixed(2)}</span>
            </div>

            <hr className="info-divider" />

            {/* Descripción */}
            <div className="info-description-section">
              <h3>Descripción</h3>
              <p>{product.description}</p>
            </div>

            {/* Selector de Tallas */}
            {sizes.length > 0 && (
              <div className="info-sizes-section">
                <div className="sizes-header">
                  <h3>Selecciona Talla</h3>
                  <span className="size-guide">Guía de Tallas</span>
                </div>

                <div className="sizes-grid">
                  {sizes.map((size) => (
                    <button
                      key={size}
                      className={`size-btn ${selectedSize === size ? 'active' : ''}`}
                      onClick={() => {
                        setSelectedSize(size);
                        setValidationError('');
                      }}
                    >
                      {size}
                    </button>
                  ))}
                </div>
                
                {validationError && (
                  <p className="validation-error-msg">{validationError}</p>
                )}
              </div>
            )}



            {/* Botón de Compra */}
            <div className="info-action-wrapper">
              <button 
                className={`btn-primary btn-add-cart-detail ${addedFeedback ? 'added' : ''}`}
                onClick={handleAddToCart}
                disabled={addedFeedback}
              >
                {addedFeedback ? (
                  <>
                    <Check size={20} />
                    <span>¡Agregado con Éxito!</span>
                  </>
                ) : (
                  <>
                    <ShoppingBag size={20} />
                    <span>Añadir al Carrito</span>
                  </>
                )}
              </button>
            </div>

            {/* Detalles de Envío Seguro */}
            <div className="shipping-info-box glass-effect">
              <div className="shipping-info-row">
                <span className="icon">🚚</span>
                <div>
                  <h4>Envío Express a Todo el País</h4>
                  <p>Entrega garantizada de 2 a 5 días hábiles.</p>
                </div>
              </div>
              <div className="shipping-info-row">
                <span className="icon">🛡️</span>
                <div>
                  <h4>Garantía de Autenticidad</h4>
                  <p>Zapatillas 100% originales verificadas.</p>
                </div>
              </div>
            </div>

          </div>
        </div>
      </div>
    </div>
  );
};

export default ProductDetail;
