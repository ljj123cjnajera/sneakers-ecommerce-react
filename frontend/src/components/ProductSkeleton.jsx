import React from 'react';

const ProductSkeleton = () => {
  return (
    <div className="product-card skeleton-card">
      {/* Contenedor de la Imagen Falsa */}
      <div className="product-image-container skeleton-pulse" style={{ background: 'rgba(255, 255, 255, 0.02)' }}>
        <div className="skeleton-img-box"></div>
      </div>

      {/* Info Falsa */}
      <div className="product-card-info" style={{ gap: '12px' }}>
        {/* Marca */}
        <div className="skeleton-line-brand skeleton-pulse"></div>
        {/* Título */}
        <div className="skeleton-line-title skeleton-pulse"></div>
        {/* Fila de precio */}
        <div className="product-card-price-row" style={{ marginTop: '5px' }}>
          <div className="skeleton-line-price skeleton-pulse"></div>
        </div>
      </div>
    </div>
  );
};

export default ProductSkeleton;
