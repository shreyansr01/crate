import React, { useState, useMemo } from 'react';
import { Search, ChevronUp, ChevronDown, Package, Plus, RefreshCw, AlertCircle } from 'lucide-react';
import StockBadge from './StockBadge';

export default function ProductList({
  products,
  loading,
  apiOnline,
  onRetry,
  onSelectProduct,
  onOpenCreate,
  initialFilter = 'all',
  onRestockProduct,
  restockingId,
}) {
  const [searchTerm, setSearchTerm] = useState('');
  const [stockFilter, setStockFilter] = useState(initialFilter);
  const [sortConfig, setSortConfig] = useState({ key: 'id', direction: 'asc' });

  React.useEffect(() => {
    if (initialFilter) {
      setStockFilter(initialFilter);
    }
  }, [initialFilter]);

  const handleSort = (key) => {
    setSortConfig((prev) => ({
      key,
      direction: prev.key === key && prev.direction === 'asc' ? 'desc' : 'asc',
    }));
  };

  const filteredProducts = useMemo(() => {
    return products.filter((product) => {
      // Stock filter
      if (stockFilter === 'out' && product.quantity !== 0) return false;
      if (stockFilter === 'low' && (product.quantity === 0 || product.quantity > 10)) return false;

      // Text search
      if (!searchTerm.trim()) return true;
      const term = searchTerm.toLowerCase();
      return (
        product.name.toLowerCase().includes(term) ||
        (product.description && product.description.toLowerCase().includes(term)) ||
        product.id.toString().includes(term)
      );
    });
  }, [products, searchTerm, stockFilter]);

  const sortedProducts = useMemo(() => {
    return [...filteredProducts].sort((a, b) => {
      const dir = sortConfig.direction === 'asc' ? 1 : -1;
      if (sortConfig.key === 'id') return (a.id - b.id) * dir;
      if (sortConfig.key === 'name') return a.name.localeCompare(b.name) * dir;
      if (sortConfig.key === 'price') return (a.price - b.price) * dir;
      if (sortConfig.key === 'quantity') return (a.quantity - b.quantity) * dir;
      return 0;
    });
  }, [filteredProducts, sortConfig]);

  const handleHeaderKeyDown = (key) => (e) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      handleSort(key);
    }
  };

  const renderSortIcon = (key) => {
    if (sortConfig.key !== key) {
      return <ChevronDown size={12} className="sort-icon-idle" />;
    }
    return sortConfig.direction === 'asc' ? (
      <ChevronUp size={12} className="sort-icon-active" />
    ) : (
      <ChevronDown size={12} className="sort-icon-active" />
    );
  };

  if (loading && products.length === 0) {
    return (
      <div className="state-container">
        <div className="spinner"></div>
        <p className="state-subtitle">Loading inventory...</p>
      </div>
    );
  }

  const lowStockCount = products.filter((p) => p.quantity > 0 && p.quantity <= 10).length;
  const outOfStockCount = products.filter((p) => p.quantity === 0).length;

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Inventory</h1>
          <p className="page-subtitle">Search, sort, and update your catalog</p>
        </div>
      </div>

      <div className="card">
        <div className="filter-toolbar">
          <div className="search-container">
            <Search className="search-icon" size={15} />
            <input
              type="text"
              className="search-field"
              placeholder="Search by name, description, or ID..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>

          <div className="filter-group">
            <button
              className={`filter-chip ${stockFilter === 'all' ? 'active' : ''}`}
              onClick={() => setStockFilter('all')}
            >
              All ({products.length})
            </button>
            <button
              className={`filter-chip ${stockFilter === 'low' ? 'active' : ''}`}
              onClick={() => setStockFilter('low')}
            >
              Low stock ({lowStockCount})
            </button>
            <button
              className={`filter-chip ${stockFilter === 'out' ? 'active' : ''}`}
              onClick={() => setStockFilter('out')}
            >
              Out of stock ({outOfStockCount})
            </button>
          </div>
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
        ) : sortedProducts.length === 0 ? (
          <div className="state-container">
            <Package size={28} style={{ color: 'var(--text-muted)' }} />
            <p className="state-title">{products.length === 0 ? 'Nothing here yet' : 'No matches'}</p>
            <p className="state-subtitle">
              {products.length === 0
                ? 'Add your first product to get started.'
                : 'Try a different search or clear your filter.'}
            </p>
            {products.length === 0 ? (
              <button type="button" className="btn btn-primary btn-sm" style={{ marginTop: '0.75rem' }} onClick={onOpenCreate}>
                <Plus size={14} /> Add product
              </button>
            ) : (
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                style={{ marginTop: '0.75rem' }}
                onClick={() => {
                  setSearchTerm('');
                  setStockFilter('all');
                }}
              >
                Clear filters
              </button>
            )}
          </div>
        ) : (
          <div className="table-wrapper">
            <table className="table">
              <thead>
                <tr>
                  <th
                    className="th-sortable"
                    tabIndex={0}
                    style={{ width: '80px', cursor: 'pointer', userSelect: 'none' }}
                    onClick={() => handleSort('id')}
                    onKeyDown={handleHeaderKeyDown('id')}
                  >
                    <span style={{ display: 'inline-flex', alignItems: 'center' }}>
                      ID {renderSortIcon('id')}
                    </span>
                  </th>
                  <th
                    className="th-sortable"
                    tabIndex={0}
                    style={{ cursor: 'pointer', userSelect: 'none' }}
                    onClick={() => handleSort('name')}
                    onKeyDown={handleHeaderKeyDown('name')}
                  >
                    <span style={{ display: 'inline-flex', alignItems: 'center' }}>
                      Name {renderSortIcon('name')}
                    </span>
                  </th>
                  <th
                    className="th-sortable th-right"
                    tabIndex={0}
                    style={{ width: '120px', cursor: 'pointer', userSelect: 'none' }}
                    onClick={() => handleSort('price')}
                    onKeyDown={handleHeaderKeyDown('price')}
                  >
                    <span style={{ display: 'inline-flex', alignItems: 'center' }}>
                      Price {renderSortIcon('price')}
                    </span>
                  </th>
                  <th
                    className="th-sortable"
                    tabIndex={0}
                    style={{ width: '150px', cursor: 'pointer', userSelect: 'none' }}
                    onClick={() => handleSort('quantity')}
                    onKeyDown={handleHeaderKeyDown('quantity')}
                  >
                    <span style={{ display: 'inline-flex', alignItems: 'center' }}>
                      Stock {renderSortIcon('quantity')}
                    </span>
                  </th>
                  <th className="th-right" style={{ width: '130px' }}>
                    Action
                  </th>
                </tr>
              </thead>
              <tbody>
                {sortedProducts.map((product) => (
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
                        onClick={() => onRestockProduct && onRestockProduct(product.id)}
                        disabled={restockingId === product.id}
                        title="Add 10 units"
                      >
                        {restockingId === product.id ? (
                          <RefreshCw size={12} style={{ animation: 'spin 0.7s linear infinite' }} />
                        ) : (
                          'Restock +10'
                        )}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
