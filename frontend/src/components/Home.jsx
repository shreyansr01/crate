import React from 'react';
import { Package, Plus, RefreshCw, AlertTriangle, AlertCircle, ArrowRight } from 'lucide-react';
import StockBadge from './StockBadge';

export default function Home({
  products,
  loading,
  apiOnline,
  onRetry,
  onOpenCreate,
  onViewChange,
  onSelectProduct,
  onRestockProduct,
  restockingId,
}) {
  if (loading && products.length === 0) {
    return (
      <div className="state-container">
        <div className="spinner"></div>
        <p className="state-subtitle">Loading inventory...</p>
      </div>
    );
  }

  const totalProducts = products.length;
  const outOfStockCount = products.filter((p) => p.quantity === 0).length;
  const lowStockCount = products.filter((p) => p.quantity > 0 && p.quantity <= 10).length;
  const attentionItems = products.filter((p) => p.quantity <= 10);

  const stats = [
    {
      filter: 'all',
      label: 'Total products',
      value: totalProducts,
      Icon: Package,
      accentColor: null,
    },
    {
      filter: 'low',
      label: 'Low stock',
      value: lowStockCount,
      Icon: AlertTriangle,
      accentColor: lowStockCount > 0 ? 'var(--warning)' : null,
    },
    {
      filter: 'out',
      label: 'Out of stock',
      value: outOfStockCount,
      Icon: AlertCircle,
      accentColor: outOfStockCount > 0 ? 'var(--danger)' : null,
    },
  ];

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Dashboard</h1>
          <p className="page-subtitle">Items running low or out of stock</p>
        </div>
      </div>

      {/* 3 Metrics Cards */}
      <div className="dashboard-stats">
        {stats.map(({ filter, label, value, Icon, accentColor }) => (
          <button
            key={filter}
            type="button"
            className="stat-card"
            onClick={() => onViewChange('inventory', filter)}
          >
            <div className="stat-header">
              <span className="stat-label">{label}</span>
              <Icon size={16} style={{ color: accentColor || 'var(--text-muted)' }} />
            </div>
            <div className="stat-footer">
              <div className="stat-value tabular-nums" style={{ color: accentColor || 'var(--text-primary)' }}>
                {value}
              </div>
              <ArrowRight size={15} className="stat-arrow" />
            </div>
          </button>
        ))}
      </div>

      {/* Attention Table */}
      <div className="card">
        <div className="card-header">
          <h2 className="card-title">Needs restocking</h2>
          <span className="badge badge-neutral tabular-nums">
            {attentionItems.length} {attentionItems.length === 1 ? 'item' : 'items'}
          </span>
        </div>

        {!apiOnline && products.length === 0 ? (
          <div className="state-container">
            <AlertCircle size={28} style={{ color: 'var(--danger)' }} />
            <p className="state-title">Server offline</p>
            <p className="state-subtitle">Start the API server to load your inventory.</p>
            <button type="button" className="btn btn-secondary btn-sm" style={{ marginTop: '0.75rem' }} onClick={onRetry}>
              <RefreshCw size={13} /> Retry
            </button>
          </div>
        ) : products.length === 0 ? (
          <div className="state-container">
            <Package size={28} style={{ color: 'var(--text-muted)' }} />
            <p className="state-title">Nothing here yet</p>
            <p className="state-subtitle">Add your first product to get started.</p>
            <button type="button" className="btn btn-primary btn-sm" style={{ marginTop: '0.75rem' }} onClick={onOpenCreate}>
              <Plus size={14} /> Add product
            </button>
          </div>
        ) : attentionItems.length === 0 ? (
          <div className="state-container">
            <Package size={28} style={{ color: 'var(--text-muted)' }} />
            <p className="state-title">All stocked up</p>
            <p className="state-subtitle">Nothing needs a restock right now.</p>
          </div>
        ) : (
          <div className="table-wrapper">
            <table className="table">
              <thead>
                <tr>
                  <th style={{ width: '80px' }}>ID</th>
                  <th>Product</th>
                  <th style={{ width: '120px' }} className="th-right">Price</th>
                  <th style={{ width: '150px' }}>Stock</th>
                  <th style={{ width: '130px' }} className="th-right">Action</th>
                </tr>
              </thead>
              <tbody>
                {attentionItems.map((product) => {
                  const isRestocking = restockingId === product.id;

                  return (
                    <tr
                      key={product.id}
                      className="row-interactive"
                      tabIndex={0}
                      onClick={() => onSelectProduct(product.id)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                          e.preventDefault();
                          onSelectProduct(product.id);
                        }
                      }}
                    >
                      <td style={{ color: 'var(--text-muted)' }} className="tabular-nums">
                        #{product.id}
                      </td>
                      <td>
                        <div className="product-name-cell">{product.name}</div>
                        {product.description && (
                          <div className="product-desc-muted">{product.description}</div>
                        )}
                      </td>
                      <td className="tabular-nums td-right" style={{ fontWeight: 500 }}>
                        ${parseFloat(product.price).toFixed(2)}
                      </td>
                      <td>
                        <StockBadge quantity={product.quantity} />
                      </td>
                      <td className="td-right" onClick={(e) => e.stopPropagation()}>
                        <button
                          className="btn btn-secondary btn-sm"
                          onClick={() => onRestockProduct(product.id)}
                          disabled={isRestocking}
                          title="Add 10 units"
                        >
                          {isRestocking ? (
                            <RefreshCw size={12} style={{ animation: 'spin 0.7s linear infinite' }} />
                          ) : (
                            'Restock +10'
                          )}
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
