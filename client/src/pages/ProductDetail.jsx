import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import {
  ArrowLeft,
  Edit,
  Trash2,
  CheckCircle2,
  AlertTriangle,
  XCircle,
  Truck,
  ShieldCheck,
  MessageCircle,
  ShoppingCart,
} from 'lucide-react';
import { getProductById, deleteProduct } from '../services/api.js';
import { useCart } from '../context/CartContext.jsx';
import LoadingSpinner from '../components/LoadingSpinner.jsx';

export const ProductDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { addToCart } = useCart();

  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [showConfirmModal, setShowConfirmModal] = useState(false);
  const [addedNotice, setAddedNotice] = useState(false);

  useEffect(() => {
    const fetchDetail = async () => {
      try {
        setLoading(true);
        setError(null);
        const data = await getProductById(id);
        setProduct(data);
      } catch (err) {
        console.error('Error al cargar detalle:', err);
        setError(err.message || 'No se pudo cargar el producto solicitado');
      } finally {
        setLoading(false);
      }
    };

    fetchDetail();
  }, [id]);

  const handleAddToCart = () => {
    addToCart(product, 1);
    setAddedNotice(true);
    setTimeout(() => setAddedNotice(false), 2500);
  };

  const handleDelete = async () => {
    try {
      setIsDeleting(true);
      await deleteProduct(id);
      navigate('/productos', { replace: true });
    } catch (err) {
      alert(`Error al eliminar: ${err.message}`);
      setIsDeleting(false);
      setShowConfirmModal(false);
    }
  };

  if (loading) {
    return <LoadingSpinner mensaje="Cargando detalles de la pieza de mueblería..." />;
  }

  if (error || !product) {
    return (
      <div className="container" style={{ padding: '4rem 1.5rem', textAlign: 'center' }}>
        <div className="alert alert-error" style={{ maxWidth: '600px', margin: '0 auto 2rem' }}>
          <span>{error || 'El producto solicitado no existe en nuestro catálogo.'}</span>
        </div>
        <Link to="/productos" className="btn btn-primary">
          <ArrowLeft size={16} /> Volver al Catálogo
        </Link>
      </div>
    );
  }

  const formattedPrice = new Intl.NumberFormat('es-AR', {
    style: 'currency',
    currency: 'ARS',
    maximumFractionDigits: 0,
  }).format(product.precio);

  return (
    <div style={{ padding: '2rem 0 5rem' }}>
      <div className="container">
        <div style={{ marginBottom: '1.5rem' }}>
          <Link
            to="/productos"
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '0.4rem',
              color: 'var(--text-muted)',
              fontWeight: 600,
              fontSize: '0.9rem',
            }}
          >
            <ArrowLeft size={16} /> Volver al catálogo de muebles
          </Link>
        </div>

        <div className="detail-grid">
          <div className="detail-gallery">
            <img
              src={product.imagen || '
