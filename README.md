<h1 align="center">
  👟 Sneakers Shop - E-Commerce Premium
</h1>

<p align="center">
  <img src="https://img.shields.io/badge/React-20232A?style=for-the-badge&logo=react&logoColor=61DAFB" />
  <img src="https://img.shields.io/badge/Vite-B73BFE?style=for-the-badge&logo=vite&logoColor=FFD62E" />
  <img src="https://img.shields.io/badge/Node.js-43853D?style=for-the-badge&logo=node.js&logoColor=white" />
  <img src="https://img.shields.io/badge/Express.js-404D59?style=for-the-badge" />
  <img src="https://img.shields.io/badge/MySQL-005C84?style=for-the-badge&logo=mysql&logoColor=white" />
</p>

<p align="center">
  Una aplicación web E-Commerce completa y moderna con interfaz de usuario premium, gestión de estado global, panel de administración interactivo y operaciones CRUD, desarrollada como proyecto técnico.
</p>

---

## 💎 Características Principales

### 🖥️ Interfaz de Usuario (Frontend)
- **Diseño Premium:** Estilos desarrollados en puro CSS implementando Glassmorphism, animaciones fluidas, y Skeleton Loaders para mejorar la UX.
- **Catálogo Dinámico:** Filtrado avanzado de productos por marca, categoría, rango de precios (slider), y ordenamiento (precio mayor/menor, nombre).
- **Quick Shop:** Modal translúcido interactivo para seleccionar talla y añadir productos directamente al carrito sin abandonar el catálogo.
- **Gestión de Estado Global:** Carrito de compras y sesión de usuario sincronizados globalmente mediante React Context API y `localStorage`.
- **Rutas Protegidas:** Diferenciación de roles entre cliente y `Admin`.

### ⚙️ Backend y Base de Datos
- **Panel Administrativo (CRUD):** Interfaz completa para crear, leer, actualizar y eliminar (CRUD) zapatillas del inventario en tiempo real.
- **RESTful API:** Endpoints independientes construidos en Node.js y Express para modularidad y escalabilidad.
- **Seguridad:** Middlewares de validación y JSON Web Tokens (JWT) para la autenticación de usuarios y rutas protegidas.
- **Arquitectura MVC:** Separación de lógica de negocio, rutas y conexión a base de datos MySQL.

## 🛠️ Stack Tecnológico

- **Frontend:** React (Vite), React Router DOM, Lucide React (Iconos), CSS3 (Variables, Grid, Flexbox).
- **Backend:** Node.js, Express.js.
- **Base de Datos:** MySQL.

---

## 🚀 Instalación y Ejecución Local

Para probar este proyecto en tu entorno local, clona este repositorio y sigue los pasos a continuación:

### 1. Configurar la Base de Datos
1. Asegúrate de tener **MySQL** corriendo.
2. Ejecuta el archivo SQL inicial (o crea la base de datos `ecommerce_db`). Puedes encontrar las consultas principales en `backend/master_init.sql`.

### 2. Levantar el Backend
Abre una terminal y navega a la carpeta `backend`:
```bash
cd backend
npm install
# Iniciar el servidor (por defecto en el puerto 3000)
node index.js
```

### 3. Levantar el Frontend
Abre una **nueva terminal** y navega a la carpeta `frontend`:
```bash
cd frontend
npm install
# Levantar el entorno de desarrollo de Vite
npm run dev
```

El frontend estará disponible en `http://localhost:5173`. 

---

## 💡 Desafíos Superados
Durante el desarrollo, nos enfocamos en no depender de librerías de terceros (como Tailwind o UI kits) para el diseño, construyendo un sistema de diseño propio basado en variables CSS que otorga **flexibilidad total y alto rendimiento**.

La gestión de las variantes de productos (tallas y colores) dentro de un contexto de comercio rápido (Quick Shop) requirió un manejo complejo de estado local cruzado con el Contexto global del carrito, resuelto exitosamente sin sobre-renderizaciones.

---
> Proyecto desarrollado para entrevista técnica. Contacto con el desarrollador: **Luis**
