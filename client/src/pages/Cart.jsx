import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Trash2, ShoppingBag, ArrowLeft, CheckCircle2 } from 'lucide-react';
import { useCart } from '../context/CartContext.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { createOrder } from '../services/api.js';

export const Cart = () => {
  const { items, totalPrice, updateQuantity, removeFromCart, clearCart } = useCart();
  const { token, isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [direccionEnvio, setDireccionEnvio] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [orderSuccess, setOrderSuccess] = useState(null);

  const formatARS = (amount) =>
    new Intl.NumberFormat('es-AR', {
      style: 'currency',
      currency: 'ARS',
      maximumFractionDigits: 0,
    }).format(amount);

  const handleCheckout = async (e) => {
    e.preventDefault();
    setError('');

    if (items.length === 0) {
      setError('Tu carrito está vacío.');
      return;
    }

    if (!isAuthenticated || !token) {
      navigate('/login', { state: { from: location } });
      return;
    }

    try {
      setSubmitting(true);
      const payload = {
        items: items.map((item) => ({
          producto: item._id,
          cantidad: item.cantidad,
        })),
        ...(direccionEnvio.trim() && { direccionEnvio: direccionEnvio.trim() }),
      };

      const createdOrder = await createOrder(payload, token);
      clearCart();
      setDireccionEnvio('');
      setOrderSuccess(createdOrder);
    } catch (err) {
      setError(err.message || 'No se pudo completar el pedido');
    } finally {
      setSubmitting(false);
    }
  };

  if (orderSuccess) {
    return (
      <section className="container" style={{ padding: '3rem 1.5rem', maxWidth: '680px' }}>
        <div
          style={{
            background: 'var(--bg-surface)',
            border: '1px solid var(--border-light)',
            borderRadius: '16px',
            padding: '2rem',
            textAlign: 'center',
          }}
        >
          <CheckCircle2 size={44} color="var(--primary)" style={{ margin: '0 auto 1rem' }} />
          <h1 style={{ fontSize: '2rem', marginBottom: '0.5rem' }}>¡Pedido registrado!</h1>
          <p style={{ color: 'var(--text-muted)', marginBottom: '1.5rem' }}>
            Tu compra #{orderSuccess._id} por <strong>{formatARS(orderSuccess.total)}</strong> ya quedó asociada a tu cuenta.
          </p>
          <div style={{ display: 'flex', gap: '1rem', justifyContent: 'center', flexWrap: 'wrap' }}>
            <button
              type="button"
              className="btn btn-primary"
              onClick={() => navigate('/mis-pedidos')}
            >
              Ver mis pedidos
            </button>
            <Link to="/productos" className="btn btn-secondary">
              Seguir explorando
            </Link>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className="container" style={{ padding: '2.5rem 1.5rem 4rem' }}>
      <div style={{ marginBottom: '1.5rem' }}>
        <Link
          to="/productos"
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '0.4rem',
            color: 'var(--text-muted)',
            fontWeight: 600,
          }}
        >
          <ArrowLeft size={16} /> Seguir comprando
        </Link>
      </div>

      <h1 style={{ fontSize: '2.2rem', marginBottom: '1.5rem' }}>
        <ShoppingBag size={28} style={{ verticalAlign: 'middle', marginRight: '0.5rem' }} />
        Carrito de compras
      </h1>

      {error && (
        <div className="alert alert-error" role="alert" style={{ marginBottom: '1.5rem' }}>
          <span>{error}</span>
        </div>
      )}

      {items.length === 0 ? (
        <div
          style={{
            background: 'var(--bg-surface)',
            border: '1px dashed var(--border-strong)',
            borderRadius: '16px',
            padding: '3rem 1.5rem',
            textAlign: 'center',
          }}
        >
          <h2 style={{ fontSize: '1.4rem', marginBottom: '0.5rem' }}>Tu carrito está vacío</h2>
          <p style={{ color: 'var(--text-muted)', marginBottom: '1.5rem' }}>
            Agregá muebles desde el catálogo para armar tu pedido.
          </p>
          <Link to="/productos" className="btn btn-primary">
            Ir al catálogo
          </Link>
        </div>
      ) : (
        <div style={{ display: 'grid', gap: '2rem', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))' }}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            {items.map((item) => (
              <div
                key={item._id}
                style={{
                  display: 'flex',
                  gap: '1rem',
                  alignItems: 'center',
                  background: 'var(--bg-surface)',
                  border: '1px solid var(--border-light)',
                  borderRadius: '12px',
                  padding: '1rem',
                }}
              >
                {item.imagen && (
                  <img
                    src={item.imagen}
                    alt={item.nombre}
                    style={{ width: '80px', height: '80px', objectFit: 'cover', borderRadius: '8px' }}
                  />
                )}
                <div style={{ flex: 1 }}>
                  <h3 style={{ fontSize: '1.05rem', marginBottom: '0.25rem' }}>{item.nombre}</h3>
                  <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>
                    {formatARS(item.precio)} c/u
                  </p>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <input
                    type="number"
                    min="1"
                    max={typeof item.stock === 'number' && item.stock > 0 ? item.stock : undefined}
                    value={item.cantidad}
                    onChange={(e) => updateQuantity(item._id, e.target.value)}
                    aria-label={`Cantidad de ${item.nombre}`}
                    className="form-input"
                    style={{ width: '70px', textAlign: 'center' }}
                  />
                  <button
                    type="button"
                    className="btn btn-danger"
                    onClick={() => removeFromCart(item._id)}
                    aria-label={`Eliminar ${item.nombre}`}
                    style={{ padding: '0.5rem 0.7rem' }}
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              </div>
            ))}
          </div>

          <form
            onSubmit={handleCheckout}
            style={{
              background: 'var(--bg-surface)',
              border: '1px solid var(--border-light)',
              borderRadius: '16px',
              padding: '1.5rem',
              alignSelf: 'start',
            }}
          >
            <h2 style={{ fontSize: '1.35rem', marginBottom: '1rem' }}>Resumen del pedido</h2>

            <div className="form-group" style={{ marginBottom: '1.25rem' }}>
              <label htmlFor="direccionEnvio" className="form-label">
                Dirección de envío (opcional)
              </label>
              <input
                id="direccionEnvio"
                type="text"
                className="form-input"
                placeholder="Ej: Av. Boedo 1234, CABA"
                value={direccionEnvio}
                onChange={(e) => setDireccionEnvio(e.target.value)}
              />
            </div>

            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                fontSize: '1.2rem',
                fontWeight: 700,
                borderTop: '1px solid var(--border-light)',
                paddingTop: '1rem',
                marginBottom: '1.25rem',
              }}
            >
              <span>Total</span>
              <span>{formatARS(totalPrice)}</span>
            </div>

            {!isAuthenticated && (
              <p style={{ fontSize: '0.88rem', color: 'var(--text-muted)', marginBottom: '0.9rem' }}>
                Necesitás iniciar sesión para confirmar tu compra. Al tocar el botón te llevamos a{' '}
                <Link to="/login" state={{ from: location }}>Ingresar</Link>.
              </p>
            )}

            <button
              type="submit"
              className="btn btn-primary"
              style={{ width: '100%', justifyContent: 'center', padding: '0.85rem 1.25rem' }}
              disabled={submitting}
            >
              {submitting
                ? 'Procesando pedido...'
                : isAuthenticated
                  ? 'Finalizar Compra'
                  : 'Iniciar sesión para Finalizar Compra'}
            </button>
          </form>
        </div>
      )}
    </section>
  );
};

export default Cart;
