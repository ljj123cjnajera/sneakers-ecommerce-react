CREATE DATABASE IF NOT EXISTS sneakers_shop;
USE sneakers_shop;

-- ==========================================
-- 1. LIMPIEZA INICIAL (Opcional)
-- Ejecutar esto asegura un inicio en limpio
-- ==========================================
DROP TABLE IF EXISTS OrderItems;
DROP TABLE IF EXISTS Orders;
DROP TABLE IF EXISTS Products;
DROP TABLE IF EXISTS Users;

-- ==========================================
-- 2. CREACIÓN DE TABLAS (Estructura Final)
-- ==========================================

CREATE TABLE Users (
    id INT AUTO_INCREMENT PRIMARY KEY,
    email VARCHAR(255) NOT NULL UNIQUE,
    password VARCHAR(255) NOT NULL,
    role VARCHAR(50) DEFAULT 'USER',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE Products (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    brand VARCHAR(100) NOT NULL,
    imageUrl VARCHAR(1000) NOT NULL,
    gallery_urls JSON NULL,
    price DECIMAL(10, 2) NOT NULL,
    old_price DECIMAL(10, 2) NULL,
    is_new TINYINT(1) DEFAULT 0,
    category VARCHAR(100) NOT NULL,
    options JSON NOT NULL,
    description TEXT NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE Orders (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    total DECIMAL(10, 2) NOT NULL,
    status VARCHAR(50) DEFAULT 'PENDING',
    mp_preference_id VARCHAR(255),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES Users(id) ON DELETE CASCADE
);

CREATE TABLE OrderItems (
    id INT AUTO_INCREMENT PRIMARY KEY,
    order_id INT NOT NULL,
    product_id INT NOT NULL,
    quantity INT NOT NULL,
    price DECIMAL(10, 2) NOT NULL,
    FOREIGN KEY (order_id) REFERENCES Orders(id) ON DELETE CASCADE,
    FOREIGN KEY (product_id) REFERENCES Products(id) ON DELETE CASCADE
);

-- ==========================================
-- 3. INSERCIÓN DE DATOS (Catálogo Inicial)
-- ==========================================

INSERT INTO Products (name, brand, imageUrl, gallery_urls, price, old_price, is_new, category, options, description) VALUES
-- Categoría: Jordan
('Retro 1 High OG', 'Jordan', 'https://images.unsplash.com/photo-1608231387042-66d1773070a5', '["https://images.unsplash.com/photo-1595950653106-6c9ebd614d3a", "https://images.unsplash.com/photo-1605340629532-6ace4dfbc0de"]', 1200.00, 1500.00, 1, 'Jordan', '[{"name": "Talla US", "type": "text", "values": ["7", "7.5", "8", "8.5", "9", "9.5", "10", "11"]}, {"name": "Color", "type": "color", "values": ["#000000", "#FFFFFF", "#FF0000"]}]', 'Air Jordan 1 clásico con paleta de colores vibrantes.'),
('Air Jordan 4 Retro', 'Jordan', 'https://images.unsplash.com/photo-1595950653106-6c9ebd614d3a', '["https://images.unsplash.com/photo-1608231387042-66d1773070a5", "https://images.unsplash.com/photo-1542291026-7eec264c27ff"]', 1450.00, NULL, 1, 'Jordan', '[{"name": "Talla US", "type": "text", "values": ["7", "7.5", "8", "8.5", "9", "9.5", "10", "11"]}, {"name": "Color", "type": "color", "values": ["#000000", "#FFFFFF", "#FF0000"]}]', 'Uno de los modelos más icónicos, detalles premium.'),
('Jordan 11 Bred', 'Jordan', 'https://images.unsplash.com/photo-1605340629532-6ace4dfbc0de', '["https://images.unsplash.com/photo-1525966222134-fcfa99b8ae77"]', 1150.00, NULL, 0, 'Jordan', '[{"name": "Talla US", "type": "text", "values": ["7", "7.5", "8", "8.5", "9", "9.5", "10", "11"]}, {"name": "Color", "type": "color", "values": ["#000000", "#FFFFFF", "#FF0000"]}]', 'Confort legendario y estilo atemporal.'),

-- Categoría: Novedades / Nike
('Dunk Low Panda', 'Nike', 'https://images.unsplash.com/photo-1595950653106-6c9ebd614d3a', '["https://images.unsplash.com/photo-1608231387042-66d1773070a5", "https://images.unsplash.com/photo-1542291026-7eec264c27ff"]', 650.00, NULL, 1, 'Novedades', '[{"name": "Talla US", "type": "text", "values": ["7", "7.5", "8", "8.5", "9", "9.5", "10", "11"]}, {"name": "Color", "type": "color", "values": ["#000000", "#FFFFFF", "#FF0000"]}]', 'El clásico blanco y negro que combina con todo.'),
('Air Max 95', 'Nike', 'https://images.unsplash.com/photo-1542291026-7eec264c27ff', '["https://images.unsplash.com/photo-1525966222134-fcfa99b8ae77"]', 720.00, 850.00, 0, 'Novedades', '[{"name": "Talla US", "type": "text", "values": ["7", "7.5", "8", "8.5", "9", "9.5", "10", "11"]}, {"name": "Color", "type": "color", "values": ["#000000", "#FFFFFF", "#FF0000"]}]', 'Soportes laterales icónicos y aire visible total.'),
('Sabrina 1', 'Nike', 'https://images.unsplash.com/photo-1525966222134-fcfa99b8ae77', '[]', 599.00, NULL, 1, 'Novedades', '[{"name": "Talla US", "type": "text", "values": ["7", "7.5", "8", "8.5", "9", "9.5", "10", "11"]}, {"name": "Color", "type": "color", "values": ["#000000", "#FFFFFF", "#FF0000"]}]', 'Tecnología React para un juego explosivo.'),

-- Categoría: Adidas
('Yeezy Boost 350', 'Adidas', 'https://images.unsplash.com/photo-1608231387042-66d1773070a5', '["https://images.unsplash.com/photo-1595950653106-6c9ebd614d3a", "https://images.unsplash.com/photo-1518002171953-a080ee817e1f"]', 1100.00, 1300.00, 1, 'Adidas', '[{"name": "Talla US", "type": "text", "values": ["7", "7.5", "8", "8.5", "9", "9.5", "10", "11"]}, {"name": "Color", "type": "color", "values": ["#000000", "#FFFFFF", "#FF0000"]}]', 'El ícono de Kanye West con suela boost.'),
('Forum Low Classic', 'Adidas', 'https://images.unsplash.com/photo-1518002171953-a080ee817e1f', '[]', 450.00, NULL, 0, 'Adidas', '[{"name": "Talla US", "type": "text", "values": ["7", "7.5", "8", "8.5", "9", "9.5", "10", "11"]}, {"name": "Color", "type": "color", "values": ["#000000", "#FFFFFF", "#FF0000"]}]', 'Silueta de baloncesto retro de los 80.'),
('Campus 00s', 'Adidas', 'https://images.unsplash.com/photo-1525966222134-fcfa99b8ae77', '["https://images.unsplash.com/photo-1608231387042-66d1773070a5"]', 380.00, NULL, 0, 'Adidas', '[{"name": "Talla US", "type": "text", "values": ["7", "7.5", "8", "8.5", "9", "9.5", "10", "11"]}, {"name": "Color", "type": "color", "values": ["#000000", "#FFFFFF", "#FF0000"]}]', 'Textura gamuzada gruesa.'),

-- Categoría: Streetwear
('Polera Gucci Black', 'Streetwear', 'https://images.unsplash.com/photo-1556821840-3a63f95609a7', '[]', 2500.00, NULL, 1, 'Streetwear', '[{"name": "Talla", "type": "text", "values": ["S", "M", "L", "XL", "XXL"]}, {"name": "Color", "type": "color", "values": ["#FFD700", "#000000", "#1E90FF"]}]', 'Luxury streetwear con capota.'),
('Chaqueta Puffer North Face', 'Streetwear', 'https://images.unsplash.com/photo-1551028719-001dd229bbfd', '[]', 1100.00, 1300.00, 0, 'Streetwear', '[{"name": "Talla", "type": "text", "values": ["S", "M", "L", "XL", "XXL"]}, {"name": "Color", "type": "color", "values": ["#FFD700", "#000000", "#1E90FF"]}]', 'Abrigo premium texturizado.'),
('Polo Supreme Neon', 'Streetwear', 'https://images.unsplash.com/photo-1576566588028-4147f3842f27', '[]', 480.00, NULL, 0, 'Streetwear', '[{"name": "Talla", "type": "text", "values": ["S", "M", "L", "XL", "XXL"]}, {"name": "Color", "type": "color", "values": ["#FFD700", "#000000", "#1E90FF"]}]', 'Playera de manga corta con estampado logo en verde.'),

-- Categoría: Tecnología
('Lentes Ray-Ban Meta', 'Tecnología', 'https://images.unsplash.com/photo-1572635196237-14b3f281503f', '[]', 1500.00, NULL, 1, 'Tecnología', '[{"name": "Color", "type": "color", "values": ["#000000", "#8B4513", "#c0c0c0"]}]', 'Gafas inteligentes con cámara integrada.'),
('AirPods Pro', 'Tecnología', 'https://images.unsplash.com/photo-1600294037681-c80b4cb5b434', '[]', 999.00, 1199.00, 0, 'Tecnología', '[{"name": "Color", "type": "color", "values": ["#FFFFFF", "#000000"]}]', 'Cancelación activa de ruido superior.'),
('iPhone 15 Case Leather', 'Tecnología', 'https://images.unsplash.com/photo-1603313011101-320f26a4f6f6', '[]', 250.00, NULL, 1, 'Tecnología', '[{"name": "Color", "type": "color", "values": ["#A52A2A", "#000000", "#000080"]}]', 'Estuche premium de cuero con soporte MagSafe.');


 