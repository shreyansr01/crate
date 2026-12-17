import React, { useState } from 'react';
import { X, AlertCircle } from 'lucide-react';
import { createProduct, updateProduct } from '../services/api';

export default function ProductForm({ productToEdit, onClose, onSaved }) {
  const isEdit = !!productToEdit;

  const [formData, setFormData] = useState({
    name: productToEdit?.name || '',
    description: productToEdit?.description || '',
    price: productToEdit ? productToEdit.price.toString() : '',
    quantity: productToEdit ? productToEdit.quantity.toString() : '',
  });

  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [generalError, setGeneralError] = useState(null);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: null }));
    }
  };

  const validate = () => {
    const errs = {};
    const priceVal = Number(formData.price);
    const qtyRaw = formData.quantity.trim();
    const qtyVal = Number(qtyRaw);

    if (!formData.name.trim()) errs.name = 'Enter a product name';
    if (!formData.price.trim() || !Number.isFinite(priceVal) || priceVal <= 0) {
      errs.price = 'Enter a price above $0';
    }
    if (!qtyRaw || !Number.isFinite(qtyVal) || qtyVal < 0) {
      errs.quantity = 'Enter 0 or more';
    } else if (!Number.isInteger(qtyVal)) {
      errs.quantity = 'Enter a whole number';
    }
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate() || submitting) return;

    setGeneralError(null);
    setSubmitting(true);

    const payload = {
      name: formData.name.trim(),
      description: formData.description.trim(),
      price: parseFloat(formData.price),
      quantity: parseInt(formData.quantity, 10),
    };

    try {
      if (isEdit) {
        const updated = await updateProduct(productToEdit.id, payload);
        if (onSaved) onSaved(updated, 'Changes saved');
      } else {
        const created = await createProduct(payload);
        if (onSaved) onSaved(created, 'Added to inventory');
      }
      onClose();
    } catch (err) {
      setGeneralError(err.message || 'Could not save product');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal-card" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h3 className="modal-title">{isEdit ? 'Edit product' : 'Add product'}</h3>
          <button className="modal-close-btn" onClick={onClose} aria-label="Close">
            <X size={15} />
          </button>
        </div>

        <form onSubmit={handleSubmit} noValidate>
          <div className="modal-body">
            {generalError && (
              <div className="form-alert" role="alert">
                <AlertCircle size={14} style={{ flexShrink: 0, color: 'var(--danger)' }} />
                <span>{generalError}</span>
              </div>
            )}

            <div className="form-group">
              <label className="form-label" htmlFor="product-name">
                Name
              </label>
              <input
                id="product-name"
                name="name"
                type="text"
                className="form-input"
                placeholder="e.g. Mechanical Keyboard"
                value={formData.name}
                onChange={handleChange}
                autoFocus
              />
              {errors.name && <span className="form-error">{errors.name}</span>}
            </div>

            <div className="form-row">
              <div className="form-group">
                <label className="form-label" htmlFor="product-price">
                  Price ($)
                </label>
                <input
                  id="product-price"
                  name="price"
                  type="number"
                  step="0.01"
                  min="0.01"
                  className="form-input tabular-nums"
                  placeholder="0.00"
                  value={formData.price}
                  onChange={handleChange}
                />
                {errors.price && <span className="form-error">{errors.price}</span>}
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="product-quantity">
                  Quantity
                </label>
                <input
                  id="product-quantity"
                  name="quantity"
                  type="number"
                  step="1"
                  min="0"
                  className="form-input tabular-nums"
                  placeholder="0"
                  value={formData.quantity}
                  onChange={handleChange}
                />
                {errors.quantity && <span className="form-error">{errors.quantity}</span>}
              </div>
            </div>

            <div className="form-group" style={{ marginBottom: 0 }}>
              <label className="form-label" htmlFor="product-description">
                Description (optional)
              </label>
              <textarea
                id="product-description"
                name="description"
                className="form-textarea"
                placeholder="Specs, model, or notes"
                value={formData.description}
                onChange={handleChange}
              />
            </div>
          </div>

          <div className="modal-footer">
            <button type="button" className="btn btn-secondary btn-sm" onClick={onClose} disabled={submitting}>
              Cancel
            </button>
            <button type="submit" className="btn btn-primary btn-sm" disabled={submitting}>
              {submitting ? 'Saving...' : isEdit ? 'Save' : 'Add product'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
