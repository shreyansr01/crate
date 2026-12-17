import React, { useState, useEffect } from 'react';
import { X, Edit3, Trash2, AlertCircle } from 'lucide-react';
import { getProductById, deleteProduct } from '../services/api';
import StockBadge from './StockBadge';

export default function ProductDetail({ productId, onClose, onEdit, onProductDeleted }) {
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(null);
  const [actionError, setActionError] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);

  useEffect(() => {
    async function loadProduct() {
      if (!productId) return;
      try {
        setLoading(true);
        setLoadError(null);
        setActionError(null);
        const data = await getProductById(productId);
        setProduct(data);
      } catch (err) {
        setLoadError(err.message || 'Could not load product');
      } finally {
        setLoading(false);
      }
    }
    loadProduct();
  }, [productId]);

  const handleDelete = async () => {
    if (!product || deleting) return;
    if (!confirmDelete) {
      setActionError(null);
      setConfirmDelete(true);
      return;
    }

    try {
      setDeleting(true);
      setActionError(null);
      await deleteProduct(product.id);
      if (onProductDeleted) onProductDeleted(product.id);
      onClose();
    } catch (err) {
      setActionError(err.message || 'Could not delete product');
      setDeleting(false);
      setConfirmDelete(false);
    }
  };

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal-card" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h3 className="modal-title">Product details</h3>
          <button className="modal-close-btn" onClick={onClose} aria-label="Close">
            <X size={15} />
          </button>
        </div>

        <div className="modal-body">
          {loading ? (
            <div className="state-container">
              <div className="spinner"></div>
              <p className="state-subtitle">Loading details...</p>
            </div>
          ) : loadError ? (
            <div className="state-container">
              <AlertCircle size={24} style={{ color: 'var(--danger)' }} />
              <p className="state-title">Could not load product</p>
              <p className="state-subtitle">
                {loadError !== 'Could not load product' ? loadError : 'Check your connection or try again.'}
              </p>
            </div>
          ) : product ? (
            <div className="detail-meta-list">
              {actionError && (
                <div className="form-alert" role="alert">
                  <AlertCircle size={14} style={{ flexShrink: 0, color: 'var(--danger)' }} />
                  <span>{actionError}</span>
                </div>
              )}
              {/* Product title with ID and Stock badge aligned right in a single row */}
              <div className="detail-header-row">
                <div className="detail-title-group">
                  <h2 className="detail-title">
                    {product.name}
                  </h2>
                  <span className="detail-id tabular-nums">#{product.id}</span>
                </div>
                <div>
                  <StockBadge quantity={product.quantity} detailed />
                </div>
              </div>

              {/* Symmetrical Price & Quantity with center divider */}
              <div className="detail-spec-box">
                <div className="spec-item">
                  <span className="spec-label">Price</span>
                  <span className="spec-value tabular-nums">${parseFloat(product.price).toFixed(2)}</span>
                </div>
                <div className="spec-item">
                  <span className="spec-label">Quantity</span>
                  <span className="spec-value tabular-nums">
                    {product.quantity} {product.quantity === 1 ? 'unit' : 'units'}
                  </span>
                </div>
              </div>

              <div>
                <div className="detail-desc-label">Description</div>
                <div className="detail-desc-content">
                  {product.description ? (
                    product.description
                  ) : (
                    <span style={{ color: 'var(--text-muted)', fontStyle: 'italic' }}>No description added.</span>
                  )}
                </div>
              </div>
            </div>
          ) : null}
        </div>

        {product && !loading && (
          <div className="modal-footer">
            {confirmDelete ? (
              <>
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  onClick={() => setConfirmDelete(false)}
                  disabled={deleting}
                >
                  Cancel
                </button>
                <button
                  type="button"
                  className="btn btn-danger btn-danger-confirm btn-sm"
                  onClick={handleDelete}
                  disabled={deleting}
                >
                  <Trash2 size={13} />
                  {deleting ? 'Deleting...' : 'Delete product'}
                </button>
              </>
            ) : (
              <>
                <button
                  type="button"
                  className="btn btn-danger btn-sm"
                  onClick={handleDelete}
                  disabled={deleting}
                >
                  <Trash2 size={13} />
                  Delete
                </button>
                <button
                  type="button"
                  className="btn btn-primary btn-sm"
                  onClick={() => onEdit(product)}
                >
                  <Edit3 size={13} />
                  Edit
                </button>
              </>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
