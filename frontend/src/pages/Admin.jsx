import React, { useState, useEffect, useContext } from 'react';
import { useNavigate } from 'react-router-dom';
import { RefreshCw, Trash2, Edit, Plus, CheckCircle, AlertTriangle, PackagePlus, Eye } from 'lucide-react';
import { AuthContext } from '../context/AuthContext';

const Admin = () => {
  const { token, user } = useContext(AuthContext);
  const navigate = useNavigate();

  // Redireccionar si no es administrador (doble guarda, además de App.jsx)
  useEffect(() => {
    if (user && user.role !== 'ADMIN') {
      navigate('/');
    }
  }, [user, navigate]);

  // Catálogo de productos
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Paginación de la Tabla
  const [currentPage, setCurrentPage] = useState(1);
  const productsPerPage = 8;

  // Formulario
  const [editingId, setEditingId] = useState(null); // null = Modo Crear, ID = Modo Editar
  const [name, setName] = useState('');
  const [brand, setBrand] = useState('');
  const [category, setCategory] = useState('');
  const [price, setPrice] = useState('');
  const [imageUrl, setImageUrl] = useState('');
  const [description, setDescription] = useState('');
  const [sizesInput, setSizesInput] = useState('7, 7.5, 8, 8.5, 9, 9.5, 10, 11'); // Default

  // Mensajes
  const [formSuccess, setFormSuccess] = useState('');
  const [formError, setFormError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const fetchProducts = async () => {
    setLoading(true);
    try {
      const response = await fetch('http://localhost:3000/api/products');
      if (!response.ok) {
        throw new Error('Error al recargar catálogo.');
      }
      const data = await response.json();
      setProducts(data);
      setCurrentPage(1); // Restablecer página al recargar
    } catch (err) {
      console.error('Error fetching admin products:', err);
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProducts();
  }, []);

  const handleEditClick = (product) => {
    setEditingId(product.id);
    setName(product.name);
    setBrand(product.brand);
    setCategory(product.category);
    setPrice(product.price);
    setImageUrl(product.imageUrl);
    setDescription(product.description);
    
    // Extraer tallas del array options
    const sizeOpt = product.options.find(o => o.type === 'text' || o.name.toLowerCase().includes('talla'));
    if (sizeOpt && sizeOpt.values) {
      setSizesInput(sizeOpt.values.join(', '));
    } else {
      setSizesInput('');
    }

    // Scroll al formulario
    const formElement = document.getElementById('admin-form-section');
    if (formElement) formElement.scrollIntoView({ behavior: 'smooth' });
  };

  const handleCancelEdit = () => {
    setEditingId(null);
    setName('');
    setBrand('');
    setCategory('');
    setPrice('');
    setImageUrl('');
    setDescription('');
    setSizesInput('7, 7.5, 8, 8.5, 9, 9.5, 10, 11');
    setFormError('');
    setFormSuccess('');
  };

  const handleDeleteClick = async (productId) => {
    if (!window.confirm('¿Estás seguro de que deseas eliminar este producto del catálogo permanentemente?')) {
      return;
    }

    try {
      const response = await fetch(`http://localhost:3000/api/products/${productId}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Error al eliminar el producto');
      }

      setFormSuccess('¡Producto eliminado correctamente!');
      setTimeout(() => setFormSuccess(''), 3000);
      fetchProducts();
    } catch (err) {
      console.error('Error deleting product:', err);
      setFormError(err.message);
      setTimeout(() => setFormError(''), 4000);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFormError('');
    setFormSuccess('');

    if (!name || !brand || !category || !price || !imageUrl || !description) {
      setFormError('Por favor, completa todos los campos obligatorios.');
      return;
    }

    setSubmitting(true);

    try {
      // Procesar tallas separadas por comas
      const sizeValues = sizesInput
        .split(',')
        .map((s) => s.trim())
        .filter((s) => s !== '');
      
      const optionsPayload = [
        {
          name: 'Talla US',
          type: 'text',
          values: sizeValues,
        },
      ];

      const url = editingId 
        ? `http://localhost:3000/api/products/${editingId}` 
        : 'http://localhost:3000/api/products';
      
      const method = editingId ? 'PUT' : 'POST';

      const response = await fetch(url, {
        method: method,
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify({
          name,
          brand,
          category,
          price: parseFloat(price),
          imageUrl,
          description,
          options: optionsPayload,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Error al guardar el producto');
      }

      setFormSuccess(editingId ? '¡Zapatilla actualizada correctamente!' : '¡Nueva zapatilla agregada al catálogo!');
      handleCancelEdit(); // Reset form
      fetchProducts(); // Recargar tabla
      
      setTimeout(() => setFormSuccess(''), 4000);
    } catch (err) {
      console.error('Error submitting product form:', err);
      setFormError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  // Paginación local de productos para el administrador
  const indexOfLastProduct = currentPage * productsPerPage;
  const indexOfFirstProduct = indexOfLastProduct - productsPerPage;
  const currentProducts = products.slice(indexOfFirstProduct, indexOfLastProduct);
  const totalPages = Math.ceil(products.length / productsPerPage);

  return (
    <div className="admin-page animate-fade-in">
      <div className="orders-container" style={{ maxWidth: '1100px' }}>
        <div className="section-header">
          <div className="title-with-btn">
            <h1 className="section-title">Panel de Administración</h1>
            <button className="btn-secondary" onClick={fetchProducts}>
              <RefreshCw size={16} />
              <span>Actualizar Tabla</span>
            </button>
          </div>
          <p style={{ color: 'var(--text-secondary)', marginTop: '-8px' }}>
            Agrega, edita y elimina zapatillas del catálogo principal de Sneakers Shop.
          </p>
          <div className="section-line"></div>
        </div>

        {/* Notificaciones de éxito/error del Panel */}
        {formSuccess && (
          <div className="auth-success-box" style={{ maxWidth: '100%' }}>
            <CheckCircle size={18} />
            <span>{formSuccess}</span>
          </div>
        )}
        {formError && (
          <div className="auth-error-box" style={{ maxWidth: '100%' }}>
            <AlertTriangle size={18} />
            <span>{formError}</span>
          </div>
        )}

        <div className="admin-grid" style={{ display: 'grid', gridTemplateColumns: '1.2fr 0.8fr', gap: '30px', alignItems: 'start', marginBottom: '60px' }}>
          
          {/* Columna de Tabla (Lectura/Eliminación) */}
          <div className="admin-table-wrapper glass-effect" style={{ padding: '24px', borderRadius: 'var(--radius-lg)', overflowX: 'auto' }}>
            <h3 style={{ marginBottom: '20px', fontSize: '1.15rem' }}>Lista de Productos</h3>
            
            {loading ? (
              <div className="loading-container" style={{ padding: '30px' }}>
                <RefreshCw size={24} className="spinner" />
                <p>Cargando catálogo...</p>
              </div>
            ) : products.length === 0 ? (
              <p style={{ color: 'var(--text-muted)', textAlign: 'center', padding: '20px' }}>No hay productos en la tienda.</p>
            ) : (
              <>
                <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
                  <thead>
                    <tr style={{ borderBottom: '1px solid var(--border-color)', color: 'var(--text-secondary)', fontSize: '0.85rem' }}>
                      <th style={{ padding: '12px 8px' }}>Producto</th>
                      <th style={{ padding: '12px 8px' }}>Categoría</th>
                      <th style={{ padding: '12px 8px' }}>Precio</th>
                      <th style={{ padding: '12px 8px', textAlign: 'center' }}>Acciones</th>
                    </tr>
                  </thead>
                  <tbody>
                    {currentProducts.map((prod) => (
                      <tr key={prod.id} style={{ borderBottom: '1px solid rgba(255, 255, 255, 0.04)', fontSize: '0.9rem' }}>
                        <td style={{ padding: '12px 8px', display: 'flex', alignItems: 'center', gap: '10px' }}>
                          <img 
                            src={prod.imageUrl} 
                            alt={prod.name} 
                            style={{ width: '40px', height: '40px', objectFit: 'contain', background: '#0d1322', borderRadius: '4px' }} 
                          />
                          <div>
                            <strong style={{ color: '#fff', display: 'block' }}>{prod.name}</strong>
                            <span style={{ fontSize: '0.75rem', color: 'var(--accent-orange)' }}>{prod.brand}</span>
                          </div>
                        </td>
                        <td style={{ padding: '12px 8px', color: 'var(--text-secondary)' }}>{prod.category}</td>
                        <td style={{ padding: '12px 8px', fontWeight: '700' }}>S/ {parseFloat(prod.price).toFixed(2)}</td>
                        <td style={{ padding: '12px 8px', textAlign: 'center' }}>
                          <div style={{ display: 'flex', gap: '8px', justifyContent: 'center' }}>
                            <button 
                              className="btn-qty" 
                              style={{ width: '32px', height: '32px' }}
                              onClick={() => handleEditClick(prod)}
                              title="Editar"
                            >
                              <Edit size={14} />
                            </button>
                            <button 
                              className="btn-qty" 
                              style={{ width: '32px', height: '32px', color: 'var(--color-error)' }}
                              onClick={() => handleDeleteClick(prod.id)}
                              title="Eliminar"
                            >
                              <Trash2 size={14} />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>

                {/* Controles de Paginación de la Tabla */}
                {totalPages > 1 && (
                  <div className="pagination-container" style={{ marginTop: '20px', marginBottom: '10px', gap: '12px' }}>
                    <button
                      type="button"
                      onClick={() => {
                        setCurrentPage((prev) => Math.max(prev - 1, 1));
                      }}
                      disabled={currentPage === 1}
                      className="pagination-arrow-btn"
                      style={{ padding: '6px 12px', fontSize: '0.8rem' }}
                    >
                      Anterior
                    </button>
                    <span style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
                      Página <strong>{currentPage}</strong> de {totalPages}
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        setCurrentPage((prev) => Math.min(prev + 1, totalPages));
                      }}
                      disabled={currentPage === totalPages}
                      className="pagination-arrow-btn"
                      style={{ padding: '6px 12px', fontSize: '0.8rem' }}
                    >
                      Siguiente
                    </button>
                  </div>
                )}
              </>
            )}
          </div>

          {/* Columna de Formulario (Creación/Actualización) */}
          <div id="admin-form-section" className="admin-form-wrapper glass-effect" style={{ padding: '24px', borderRadius: 'var(--radius-lg)' }}>
            <h3 style={{ marginBottom: '15px', fontSize: '1.15rem', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <PackagePlus size={18} className="icon-orange" />
              <span>{editingId ? `Editar Producto #${editingId}` : 'Agregar Zapatilla'}</span>
            </h3>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.8rem', marginTop: '-10px', marginBottom: '20px' }}>
              {editingId ? 'Modifica los valores deseados y haz clic en Guardar.' : 'Lleva el catálogo al siguiente nivel agregando un nuevo modelo.'}
            </p>

            <form onSubmit={handleSubmit} className="auth-form">
              <div className="input-group-auth">
                <label>Nombre de la Zapatilla *</label>
                <input
                  type="text"
                  placeholder="Retro 4 Military Blue"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="form-input"
                  required
                />
              </div>

              <div className="input-group-auth" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '15px' }}>
                <div>
                  <label>Marca *</label>
                  <input
                    type="text"
                    placeholder="Jordan"
                    value={brand}
                    onChange={(e) => setBrand(e.target.value)}
                    className="form-input"
                    required
                  />
                </div>
                <div>
                  <label>Categoría *</label>
                  <input
                    type="text"
                    placeholder="Jordan"
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    className="form-input"
                    required
                  />
                </div>
              </div>

              <div className="input-group-auth">
                <label>Precio en Soles (S/) *</label>
                <input
                  type="number"
                  step="0.01"
                  placeholder="1250.00"
                  value={price}
                  onChange={(e) => setPrice(e.target.value)}
                  className="form-input"
                  required
                />
              </div>

              <div className="input-group-auth">
                <label>URL de Imagen Principal *</label>
                <input
                  type="url"
                  placeholder="https://images.unsplash.com/..."
                  value={imageUrl}
                  onChange={(e) => setImageUrl(e.target.value)}
                  className="form-input"
                  required
                />
              </div>

              <div className="input-group-auth">
                <label>Tallas Disponibles (Separadas por Comas) *</label>
                <input
                  type="text"
                  placeholder="7, 8, 8.5, 9, 10, 11"
                  value={sizesInput}
                  onChange={(e) => setSizesInput(e.target.value)}
                  className="form-input"
                  required
                />
              </div>

              <div className="input-group-auth">
                <label>Descripción *</label>
                <textarea
                  placeholder="Detalles de la zapatilla, materiales y confort..."
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="form-input"
                  style={{ minHeight: '100px', resize: 'vertical' }}
                  required
                />
              </div>

              <div style={{ display: 'flex', gap: '10px', marginTop: '10px' }}>
                <button type="submit" className="btn-primary" style={{ flex: '1', padding: '12px' }} disabled={submitting}>
                  {submitting ? (
                    <RefreshCw size={16} className="spinner" />
                  ) : (
                    <span>{editingId ? 'Guardar Cambios' : 'Agregar Zapatilla'}</span>
                  )}
                </button>

                {editingId && (
                  <button type="button" className="btn-secondary" style={{ padding: '12px' }} onClick={handleCancelEdit}>
                    Cancelar
                  </button>
                )}
              </div>
            </form>
          </div>

        </div>
      </div>
    </div>
  );
};

export default Admin;
