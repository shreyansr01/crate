import React, { useState, useEffect } from 'react';
import { X, Edit3, Trash2 } from 'lucide-react';
import { getProductById, deleteProduct } from '../services/api';

export default function ProductDetail({ productId, onClose, onEdit, onProductDeleted }) {
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);

  useEffect(() => {
    async function loadProduct() {
      if (!productId) return;
      try {
        setLoading(true);
        setError(null);
        const data = await getProductById(productId);
        setProduct(data);
      } catch (err) {
        setError(err.message || 'Product not found');
      } finally {
        setLoading(false);
      }
    }
    loadProduct();
  }, [productId]);

  const handleDelete = async () => {
    if (!product || deleting) return;
    if (!confirmDelete) {
      setConfirmDelete(true);
      return;
    }

    try {
      setDeleting(true);
      await deleteProduct(product.id);
      if (onProductDeleted) onProductDeleted(product.id);
      onClose();
    } catch (err) {
      setError(err.message || 'Failed to delete product');
      setDeleting(false);
      setConfirmDelete(false);
    }
  };

  const getStockBadge = (quantity) => {
    if (quantity === 0) {
      return (
        <span className="badge badge-danger tabular-nums">
          Out of stock
        </span>
      );
    }
    if (quantity <= 10) {
      return (
        <span className="badge badge-warning tabular-nums">
          Low stock ({quantity})
        </span>
      );
    }
    return (
      <span className="badge badge-success tabular-nums">
        In stock ({quantity})
      </span>
    );
  };

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal-card" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h3 className="modal-title">Product Details</h3>
          <button className="modal-close-btn" onClick={onClose} aria-label="Close">
            <X size={15} />
          </button>
        </div>

        <div className="modal-body">
          {loading ? (
            <div className="state-container">
              <div className="spinner"></div>
            </div>
          ) : error ? (
            <div className="state-container">
              <p className="state-title">{error}</p>
            </div>
          ) : product ? (
            <div className="detail-meta-list">
              {/* Product title with ID and Stock badge aligned right in a single row */}
              <div className="detail-header-row">
                <div className="detail-title-group">
                  <h2 className="detail-title">
                    {product.name}
                  </h2>
                  <span className="badge badge-neutral tabular-nums">#{product.id}</span>
                </div>
                <div>
                  {getStockBadge(product.quantity)}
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
                  <span className="spec-value tabular-nums">{product.quantity} units</span>
                </div>
              </div>

              <div>
                <div className="detail-desc-label">Description</div>
                <div className="detail-desc-content">
                  {product.description ? (
                    product.description
                  ) : (
                    <span style={{ color: 'var(--text-muted)', fontStyle: 'italic' }}>No description.</span>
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
                  className="btn btn-danger btn-sm"
                  onClick={handleDelete}
                  disabled={deleting}
                >
                  <Trash2 size={13} />
                  {deleting ? 'Deleting...' : 'Confirm Delete'}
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
