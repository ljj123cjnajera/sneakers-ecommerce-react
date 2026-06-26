import React, { useState, useEffect, useContext } from 'react';
import { createPortal } from 'react-dom';
import { Link } from 'react-router-dom';
import { Search, SlidersHorizontal, RefreshCw, X, ShoppingBag, Check } from 'lucide-react';
import ProductSkeleton from '../components/ProductSkeleton';
import { CartContext } from '../context/CartContext';

const Home = () => {
  const { addToCart } = useContext(CartContext);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  
  // Filtros
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('Todos');
  const [selectedBrand, setSelectedBrand] = useState('Todas');
  const [maxPrice, setMaxPrice] = useState(3000); // Precio máximo por defecto
  const [sortBy, setSortBy] = useState('recomendados'); // Orden predeterminado
  
  // Paginación
  const [currentPage, setCurrentPage] = useState(1);
  const productsPerPage = 12;

  // Estados para Compra Rápida (Quick Shop)
  const [quickShopProduct, setQuickShopProduct] = useState(null);
  const [quickSize, setQuickSize] = useState('');
  const [quickColor, setQuickColor] = useState('');
  const [quickValidationError, setQuickValidationError] = useState('');
  const [quickAddedFeedback, setQuickAddedFeedback] = useState(false);

  // Resetear página actual a 1 cada vez que cambien los filtros o el orden
  useEffect(() => {
    setCurrentPage(1);
  }, [searchTerm, selectedCategory, selectedBrand, maxPrice, sortBy]);

  // Limpiar estados de Compra Rápida al cambiar de producto seleccionado
  useEffect(() => {
    setQuickSize('');
    setQuickColor('');
    setQuickValidationError('');
    setQuickAddedFeedback(false);
  }, [quickShopProduct]);
  
  useEffect(() => {
    const fetchProducts = async () => {
      try {
        const response = await fetch('http://localhost:3000/api/products');
        if (!response.ok) {
          throw new Error('No se pudo cargar el catálogo de productos');
        }
        const data = await response.json();
        setProducts(data);
      } catch (err) {
        console.error('Error fetching products:', err);
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchProducts();
  }, []);

  // Extraer marcas y categorías únicas
  const categories = ['Todos', ...new Set(products.map((p) => p.category))];
  const brands = ['Todas', ...new Set(products.map((p) => p.brand))];

  // Filtrado de productos
  const filteredProducts = products.filter((product) => {
    const matchesSearch = 
      product.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      product.brand.toLowerCase().includes(searchTerm.toLowerCase()) ||
      product.description.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesCategory = selectedCategory === 'Todos' || product.category === selectedCategory;
    const matchesBrand = selectedBrand === 'Todas' || product.brand === selectedBrand;
    const matchesPrice = parseFloat(product.price) <= maxPrice;

    return matchesSearch && matchesCategory && matchesBrand && matchesPrice;
  });

  // Ordenación de productos
  const sortedProducts = [...filteredProducts].sort((a, b) => {
    if (sortBy === 'precio-asc') {
      return parseFloat(a.price) - parseFloat(b.price);
    }
    if (sortBy === 'precio-desc') {
      return parseFloat(b.price) - parseFloat(a.price);
    }
    if (sortBy === 'nombre-asc') {
      return a.name.localeCompare(b.name);
    }
    if (sortBy === 'novedades') {
      if (a.is_new !== b.is_new) {
        return b.is_new - a.is_new;
      }
      return b.id - a.id;
    }
    // Recomendados (default)
    return b.id - a.id;
  });

  // Cálculos de Paginación
  const indexOfLastProduct = currentPage * productsPerPage;
  const indexOfFirstProduct = indexOfLastProduct - productsPerPage;
  const currentProducts = sortedProducts.slice(indexOfFirstProduct, indexOfLastProduct);
  const totalPages = Math.ceil(sortedProducts.length / productsPerPage);

  // Mapa de Colores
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

  const handleQuickAddToCart = () => {
    if (!quickShopProduct) return;

    const sizeOption = quickShopProduct.options?.find(
      (opt) => opt.type === 'text' || opt.name.toLowerCase().includes('talla')
    );
    const sizes = sizeOption ? sizeOption.values : [];

    if (sizes.length > 0 && !quickSize) {
      setQuickValidationError('Por favor, selecciona una talla.');
      return;
    }

    setQuickValidationError('');

    const formattedSize = quickSize ? `${quickSize}` : 'Única';

    addToCart(quickShopProduct, formattedSize);

    setQuickAddedFeedback(true);
    setTimeout(() => {
      setQuickAddedFeedback(false);
      setQuickShopProduct(null); // Cerrar modal tras agregar
    }, 1500);
  };

  return (
    <div className="home-page animate-fade-in">
      {/* Hero Section */}
      <section className="hero-section">
        <div className="hero-content">
          <span className="hero-subtitle">TEMPORADA 2026</span>
          <h1 className="hero-title">
            DEFINE TU ESTILO CON <span className="highlight-text">CADA PASO</span>
          </h1>
          <p className="hero-description">
            Descubre las colecciones exclusivas de las marcas más icónicas del mundo del calzado urbano. Sneakers diseñados para el confort, el rendimiento y un estilo único.
          </p>
          <div className="hero-buttons">
            <a href="#catalogo" className="btn-primary">Ver Colección</a>
            <button className="btn-secondary" onClick={() => {
              setSelectedCategory('Jordan');
              const el = document.getElementById('catalogo');
              if (el) el.scrollIntoView({ behavior: 'smooth' });
            }}>Ediciones Limitadas</button>
          </div>
        </div>
        <div className="hero-visual">
          <div className="hero-circle-glow"></div>
          {/* Imagen ilustrativa deportiva premium de alta resolución de Unsplash */}
          <img 
            src="https://images.unsplash.com/photo-1542291026-7eec264c27ff" 
            alt="Air Max Premium Hero" 
            className="hero-main-img" 
          />
        </div>
      </section>

      {/* Catálogo Section */}
      <section id="catalogo" className="catalog-section">
        <div className="section-header">
          <h2 className="section-title">Catálogo Completo</h2>
          <div className="section-line"></div>
        </div>

        {/* Filtros Container */}
        <div className="filters-container glass-effect">
          <div className="filters-top-row">
            <div className="search-bar-wrapper">
              <Search size={18} className="search-icon" />
              <input
                type="text"
                placeholder="Buscar zapatillas, marcas, modelos..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="search-input"
              />
            </div>
            
            <div className="sort-wrapper">
              <span className="sort-label">Ordenar por:</span>
              <select 
                value={sortBy} 
                onChange={(e) => setSortBy(e.target.value)}
                className="sort-select"
              >
                <option value="recomendados">Recomendados</option>
                <option value="precio-asc">Precio: Bajo a Alto</option>
                <option value="precio-desc">Precio: Alto a Bajo</option>
                <option value="nombre-asc">Nombre: A-Z</option>
                <option value="novedades">Novedades</option>
              </select>
            </div>
          </div>

          <div className="filter-dropdowns">
            <div className="filter-group">
              <span className="filter-label">Categoría:</span>
              <div className="filter-pills">
                {categories.map((cat) => (
                  <button
                    key={cat}
                    className={`pill-btn ${selectedCategory === cat ? 'active' : ''}`}
                    onClick={() => setSelectedCategory(cat)}
                  >
                    {cat}
                  </button>
                ))}
              </div>
            </div>

            <div className="filter-group">
              <span className="filter-label">Marca:</span>
              <div className="filter-pills">
                {brands.map((br) => (
                  <button
                    key={br}
                    className={`pill-btn ${selectedBrand === br ? 'active' : ''}`}
                    onClick={() => setSelectedBrand(br)}
                  >
                    {br}
                  </button>
                ))}
              </div>
            </div>

            {/* Slider de Precio */}
            <div className="filter-group price-filter-group">
              <span className="filter-label">Precio Máximo: <strong className="price-value">S/ {maxPrice}</strong></span>
              <div className="price-slider-wrapper">
                <input
                  type="range"
                  min="200"
                  max="3000"
                  step="50"
                  value={maxPrice}
                  onChange={(e) => setMaxPrice(Number(e.target.value))}
                  className="price-slider"
                />
                <div className="price-slider-labels">
                  <span>S/ 200</span>
                  <span>S/ 3000</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Products Grid */}
        {loading ? (
          <div className="products-grid">
            {Array.from({ length: 4 }).map((_, idx) => (
              <ProductSkeleton key={idx} />
            ))}
          </div>
        ) : error ? (
          <div className="error-container">
            <p className="error-message">⚠️ Error: {error}</p>
            <button className="btn-primary" onClick={() => window.location.reload()}>Reintentar</button>
          </div>
        ) : sortedProducts.length === 0 ? (
          <div className="no-results-container">
            <h3>No se encontraron resultados</h3>
            <p>Intenta cambiar los términos de búsqueda o los filtros seleccionados.</p>
            <button className="btn-secondary" onClick={() => {
              setSearchTerm('');
              setSelectedCategory('Todos');
              setSelectedBrand('Todas');
              setMaxPrice(3000);
              setSortBy('recomendados');
            }}>Restablecer Filtros</button>
          </div>
        ) : (
          <>
            <div className="products-grid">
              {currentProducts.map((product) => {
                const isDiscount = product.old_price && parseFloat(product.old_price) > parseFloat(product.price);
                
                return (
                  <div key={product.id} className="product-card">
                    {/* Badges */}
                    <div className="product-badges">
                      {product.is_new === 1 && <span className="badge-new">Nuevo</span>}
                      {isDiscount && <span className="badge-sale">Oferta</span>}
                    </div>

                    {/* Imagen del producto */}
                    <div className="product-image-container">
                      <img 
                        src={product.imageUrl} 
                        alt={product.name} 
                        className="product-card-img" 
                        loading="lazy"
                      />
                      <div className="product-card-overlay">
                        <Link to={`/product/${product.id}`} className="btn-secondary btn-quick-view">
                          Detalle Completo
                        </Link>
                        <button 
                          className="btn-primary btn-quick-shop"
                          onClick={() => setQuickShopProduct(product)}
                        >
                          Compra Rápida
                        </button>
                      </div>
                    </div>

                    {/* Info del producto */}
                    <div className="product-card-info">
                      <span className="product-card-brand">{product.brand}</span>
                      <h3 className="product-card-title">{product.name}</h3>
                      
                      <div className="product-card-price-row">
                        <div className="price-wrapper">
                          {isDiscount && (
                            <span className="price-old">S/ {parseFloat(product.old_price).toFixed(2)}</span>
                          )}
                          <span className="price-current">S/ {parseFloat(product.price).toFixed(2)}</span>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Paginación */}
            {totalPages > 1 && (
              <div className="pagination-container">
                <button 
                  onClick={() => {
                    setCurrentPage((prev) => Math.max(prev - 1, 1));
                    document.getElementById('catalogo').scrollIntoView({ behavior: 'smooth' });
                  }}
                  disabled={currentPage === 1}
                  className="pagination-arrow-btn"
                >
                  Anterior
                </button>
                
                {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
                  <button
                    key={page}
                    onClick={() => {
                      setCurrentPage(page);
                      document.getElementById('catalogo').scrollIntoView({ behavior: 'smooth' });
                    }}
                    className={`pagination-number-btn ${currentPage === page ? 'active' : ''}`}
                  >
                    {page}
                  </button>
                ))}
                
                <button 
                  onClick={() => {
                    setCurrentPage((prev) => Math.min(prev + 1, totalPages));
                    document.getElementById('catalogo').scrollIntoView({ behavior: 'smooth' });
                  }}
                  disabled={currentPage === totalPages}
                  className="pagination-arrow-btn"
                >
                  Siguiente
                </button>
              </div>
            )}
          </>
        )}
      </section>

      {/* Modal Quick Shop */}
      {quickShopProduct && createPortal(
        (() => {
          const sizeOption = quickShopProduct.options?.find(
            (opt) => opt.type === 'text' || opt.name.toLowerCase().includes('talla')
          );
          const sizes = sizeOption ? sizeOption.values : [];

          return (
            <div className="quick-shop-overlay" onClick={() => setQuickShopProduct(null)}>
              <div className="quick-shop-modal glass-effect animate-scale-up" onClick={(e) => e.stopPropagation()}>
                <button className="quick-shop-close" onClick={() => setQuickShopProduct(null)}>
                  <X size={20} />
                </button>

                <div className="quick-shop-content">
                  <div className="quick-shop-image-container">
                    <img src={quickShopProduct.imageUrl} alt={quickShopProduct.name} />
                  </div>

                  <div className="quick-shop-details">
                    <span className="quick-shop-brand">{quickShopProduct.brand}</span>
                    <h3 className="quick-shop-title">{quickShopProduct.name}</h3>
                    <span className="quick-shop-price">S/ {parseFloat(quickShopProduct.price).toFixed(2)}</span>
                    
                    <hr className="quick-shop-divider" />

                    {/* Tallas */}
                    {sizes.length > 0 && (
                      <div className="quick-shop-section">
                        <h4 className="quick-shop-section-title">Talla US:</h4>
                        <div className="quick-shop-sizes-grid">
                          {sizes.map((size) => (
                            <button
                              key={size}
                              className={`quick-size-btn ${quickSize === size ? 'active' : ''}`}
                              onClick={() => {
                                setQuickSize(size);
                                setQuickValidationError('');
                              }}
                            >
                              {size}
                            </button>
                          ))}
                        </div>
                      </div>
                    )}

                    {quickValidationError && (
                      <p className="quick-validation-error">{quickValidationError}</p>
                    )}

                    <button
                      className={`btn-primary btn-quick-add ${quickAddedFeedback ? 'added' : ''}`}
                      onClick={handleQuickAddToCart}
                      disabled={quickAddedFeedback}
                    >
                      {quickAddedFeedback ? (
                        <>
                          <Check size={18} />
                          <span>¡Agregado!</span>
                        </>
                      ) : (
                        <>
                          <ShoppingBag size={18} />
                          <span>Agregar al Carrito</span>
                        </>
                      )}
                    </button>
                  </div>
                </div>
              </div>
            </div>
          );
        })(),
        document.body
      )}
    </div>
  );
};

export default Home;
