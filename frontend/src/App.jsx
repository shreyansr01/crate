import React, { useState, useEffect, useCallback, useRef } from 'react';
import { Package, Plus, Check, ArrowUpRight, AlertCircle } from 'lucide-react';
import Home from './components/Home';
import ProductList from './components/ProductList';
import ProductDetail from './components/ProductDetail';
import ProductForm from './components/ProductForm';
import { getProducts, getWelcomeMessage, restockProduct } from './services/api';

export default function App() {
  const [currentView, setCurrentView] = useState('dashboard'); // 'dashboard' | 'inventory'
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [apiOnline, setApiOnline] = useState(true);
  const [restockingId, setRestockingId] = useState(null);

  // Modal state: { type: 'detail' | 'create' | 'edit' | null, productId: null, product: null }
  const [modal, setModal] = useState({ type: null, productId: null, product: null });
  const [toast, setToast] = useState(null);
  const toastTimerRef = useRef(null);

  const showToast = useCallback((message, type = 'success') => {
    if (toastTimerRef.current) {
      clearTimeout(toastTimerRef.current);
    }
    setToast({ message, type });
    toastTimerRef.current = setTimeout(() => {
      setToast(null);
      toastTimerRef.current = null;
    }, 3000);
  }, []);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current) {
        clearTimeout(toastTimerRef.current);
      }
    };
  }, []);

  const loadData = useCallback(async () => {
    try {
      setLoading(true);
      const [welcome, prods] = await Promise.allSettled([
        getWelcomeMessage(),
        getProducts(),
      ]);

      if (welcome.status === 'fulfilled') {
        setApiOnline(true);
      } else {
        setApiOnline(false);
      }

      if (prods.status === 'fulfilled') {
        setProducts(prods.value || []);
      }
    } catch {
      setApiOnline(false);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  // Handle escape key to close modal
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape' && modal.type) {
        setModal({ type: null, productId: null, product: null });
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [modal.type]);

  const handleRestock = async (productId) => {
    try {
      setRestockingId(productId);
      const updated = await restockProduct(productId, 10);
      setProducts((prev) => prev.map((p) => (p.id === productId ? updated : p)));
      showToast('Added 10 units');
    } catch (err) {
      showToast(err.message || 'Could not restock product', 'error');
    } finally {
      setRestockingId(null);
    }
  };

  const handleProductSaved = (savedProduct, message) => {
    setProducts((prev) => {
      const exists = prev.some((p) => p.id === savedProduct.id);
      if (exists) {
        return prev.map((p) => (p.id === savedProduct.id ? savedProduct : p));
      }
      return [savedProduct, ...prev];
    });
    showToast(message || 'Changes saved');
  };

  const handleProductDeleted = (deletedId) => {
    setProducts((prev) => prev.filter((p) => p.id !== deletedId));
    showToast('Product deleted');
  };

  const openDetail = (productId) => {
    setModal({ type: 'detail', productId, product: null });
  };

  const openCreate = () => {
    setModal({ type: 'create', productId: null, product: null });
  };

  const openEdit = (product) => {
    setModal({ type: 'edit', productId: product.id, product });
  };

  const closeModal = () => {
    setModal({ type: null, productId: null, product: null });
  };

  const [inventoryFilter, setInventoryFilter] = useState('all');

  const handleViewChange = (view, filter = 'all') => {
    setCurrentView(view);
    if (view === 'inventory') {
      setInventoryFilter(filter);
    }
  };

  const handleReload = () => {
    window.location.reload();
  };

  return (
    <div className="app-layout">
      {/* Top Navbar */}
      <header className="top-navbar">
        <div className="navbar-inner">
          {/* Decluttered brand button: clicking logo or name reloads page */}
          <button type="button" className="brand-link" onClick={handleReload} title="Reload page">
            <span className="brand-icon-naked">
              <Package size={20} />
            </span>
            <span>Crate</span>
          </button>

          <nav className="nav-tabs-centered" aria-label="Primary">
            <button
              type="button"
              className={`nav-tab ${currentView === 'dashboard' ? 'active' : ''}`}
              onClick={() => handleViewChange('dashboard')}
              aria-current={currentView === 'dashboard' ? 'page' : undefined}
            >
              Dashboard
            </button>
            <button
              type="button"
              className={`nav-tab ${currentView === 'inventory' ? 'active' : ''}`}
              onClick={() => handleViewChange('inventory', 'all')}
              aria-current={currentView === 'inventory' ? 'page' : undefined}
            >
              <span>Inventory</span>
              <span className="tab-count">{products.length}</span>
            </button>
          </nav>

          <div className="nav-right">
            <button type="button" className="btn btn-primary btn-sm" onClick={openCreate}>
              <Plus size={14} /> Add product
            </button>
          </div>
        </div>
      </header>

      {/* Main View Area */}
      <main className="main-content">
        {currentView === 'dashboard' ? (
          <Home
            products={products}
            loading={loading}
            apiOnline={apiOnline}
            onRetry={loadData}
            onOpenCreate={openCreate}
            onViewChange={handleViewChange}
            onSelectProduct={openDetail}
            onRestockProduct={handleRestock}
            restockingId={restockingId}
          />
        ) : (
          <ProductList
            products={products}
            loading={loading}
            apiOnline={apiOnline}
            onRetry={loadData}
            onSelectProduct={openDetail}
            onOpenCreate={openCreate}
            initialFilter={inventoryFilter}
            onRestockProduct={handleRestock}
            restockingId={restockingId}
          />
        )}
      </main>

      {/* Minimal Footer */}
      <footer className="app-footer">
        <div className="footer-inner">
          <div className="footer-left">
            <div className="status-indicator">
              <span className={`status-dot ${apiOnline ? '' : 'error'}`}></span>
              <span>{apiOnline ? 'Online' : 'Offline'}</span>
            </div>
          </div>

          <div className="footer-right">
            <a
              href="https://shreyansr.vercel.app/"
              target="_blank"
              rel="noreferrer"
              className="footer-link"
            >
              <span>Shreyan Sardar</span>
              <ArrowUpRight size={13} className="footer-icon-arrow" />
            </a>
          </div>
        </div>
      </footer>

      {/* Centered Symmetrical Modals */}
      {modal.type === 'detail' && (
        <ProductDetail
          productId={modal.productId}
          onClose={closeModal}
          onEdit={openEdit}
          onProductDeleted={handleProductDeleted}
        />
      )}

      {(modal.type === 'create' || modal.type === 'edit') && (
        <ProductForm
          productToEdit={modal.product}
          onClose={closeModal}
          onSaved={handleProductSaved}
        />
      )}

      {/* Toast Notification */}
      {toast && (
        <div className={`toast ${toast.type === 'error' ? 'toast-error' : ''}`} role="status" aria-live="polite">
          {toast.type === 'error' ? (
            <AlertCircle size={14} style={{ color: 'var(--danger)' }} />
          ) : (
            <Check size={14} style={{ color: 'var(--success)' }} />
          )}
          <span>{toast.message}</span>
        </div>
      )}
    </div>
  );
}
