import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import Navbar from './components/Navbar.jsx';
import Footer from './components/Footer.jsx';
import Home from './pages/Home.jsx';
import Catalog from './pages/Catalog.jsx';
import ProductDetail from './pages/ProductDetail.jsx';
import Contact from './pages/Contact.jsx';
import ProductCreate from './pages/ProductCreate.jsx';
import ProductEdit from './pages/ProductEdit.jsx';
import Cart from './pages/Cart.jsx';
import ProtectedRoute from './components/ProtectedRoute.jsx';
import Login from './pages/Login.jsx';
import Register from './pages/Register.jsx';
import Profile from './pages/Profile.jsx';
import MyOrders from './pages/MyOrders.jsx';

export const App = () => {
  return (
    <div className="app-container">
      {/* Barra de navegación superior fija */}
      <Navbar />

      {/* Contenido principal con las rutas de la consigna */}
      <main className="main-content">
        <Routes>
          {/* 1. / — Inicio */}
          <Route path="/" element={<Home />} />

          {/* 2. /productos — Catálogo */}
          <Route path="/productos" element={<Catalog />} />

          {/* 3. /productos/:id — Detalle (useParams) */}
          <Route path="/productos/:id" element={<ProductDetail />} />

          {/* 4. /carrito — Carrito de compras */}
          <Route path="/carrito" element={<Cart />} />

          {/* 5. /contacto — Formulario */}
          <Route path="/contacto" element={<Contact />} />

          {/* 6. /admin/crear-producto — Alta de producto */}
          <Route path="/admin/crear-producto" element={<ProductCreate />} />

          {/* 7. /admin/editar-producto/:id — Edición de producto */}
          <Route path="/admin/editar-producto/:id" element={<ProductEdit />} />

          {/* 8. /login y /registro — Autenticación */}
          <Route path="/login" element={<Login />} />
          <Route path="/registro" element={<Register />} />

          {/* 9. /perfil y /mis-pedidos — Rutas protegidas */}
          <Route path="/perfil" element={<ProtectedRoute><Profile /></ProtectedRoute>} />
          <Route path="/mis-pedidos" element={<ProtectedRoute><MyOrders /></ProtectedRoute>} />

          {/* Redirección por defecto para rutas no existentes */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>

      {/* Pie de página institucional */}
      <Footer />
    </div>
  );
};

export default App;
