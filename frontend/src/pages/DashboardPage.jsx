import { useCallback, useEffect, useState } from 'react';
import { fetchOrders } from '../api/orderApi';
import CreateOrderModal from '../components/CreateOrderModal';
import Navbar from '../components/Navbar';
import OrderCard from '../components/OrderCard';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

const PAGE_SIZE = 8;

export default function DashboardPage() {
  const { user } = useAuth();
  const { addToast } = useToast();

  const [orders, setOrders] = useState([]);
  const [pagination, setPagination] = useState({ total: 0, page: 1, totalPages: 1 });
  const [loadingOrders, setLoadingOrders] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);

  const loadOrders = useCallback(async (page = 1) => {
    setLoadingOrders(true);
    try {
      const { data } = await fetchOrders(page, PAGE_SIZE);
      setOrders(data.data.orders);
      setPagination(data.data.pagination);
    } catch {
      addToast('Failed to load orders. Please refresh.', 'error');
    } finally {
      setLoadingOrders(false);
    }
  }, [addToast]);

  useEffect(() => {
    loadOrders(currentPage);
  }, [currentPage, loadOrders]);

  const handleOrderCreated = (newOrder) => {
    setOrders((prev) => [newOrder, ...prev]);
    setPagination((prev) => ({ ...prev, total: prev.total + 1 }));
  };

  const greeting = () => {
    const h = new Date().getHours();
    if (h < 12) return 'Good morning';
    if (h < 18) return 'Good afternoon';
    return 'Good evening';
  };

  return (
    <div className="page">
      <Navbar />

      <main className="dashboard">
        {/* ── Header ── */}
        <section className="dashboard__hero">
          <div className="dashboard__hero-text">
            <h1 className="dashboard__greeting">
              {greeting()}, {user?.name?.split(' ')[0]} 👋
            </h1>
            <p className="dashboard__subtitle">Here&apos;s an overview of your orders.</p>
          </div>
          <button className="btn btn--primary" onClick={() => setShowModal(true)}>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
              <line x1="12" y1="5" x2="12" y2="19" />
              <line x1="5" y1="12" x2="19" y2="12" />
            </svg>
            Place Order
          </button>
        </section>

        {/* ── Stats ── */}
        <section className="stats-grid">
          <div className="stat-card">
            <div className="stat-card__icon stat-card__icon--indigo">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M6 2L3 6v14a2 2 0 002 2h14a2 2 0 002-2V6l-3-4z" /><line x1="3" y1="6" x2="21" y2="6" /><path d="M16 10a4 4 0 01-8 0" />
              </svg>
            </div>
            <div>
              <p className="stat-card__label">Total Orders</p>
              <p className="stat-card__value">{pagination.total}</p>
            </div>
          </div>

          <div className="stat-card">
            <div className="stat-card__icon stat-card__icon--green">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <polyline points="20 6 9 17 4 12" />
              </svg>
            </div>
            <div>
              <p className="stat-card__label">Active Session</p>
              <p className="stat-card__value">Online</p>
            </div>
          </div>

          <div className="stat-card">
            <div className="stat-card__icon stat-card__icon--purple">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M20 21v-2a4 4 0 00-4-4H8a4 4 0 00-4 4v2" /><circle cx="12" cy="7" r="4" />
              </svg>
            </div>
            <div>
              <p className="stat-card__label">Account</p>
              <p className="stat-card__value">{user?.email}</p>
            </div>
          </div>
        </section>

        {/* ── Orders List ── */}
        <section className="orders-section">
          <div className="orders-section__header">
            <h2 className="orders-section__title">Your Orders</h2>
            <span className="badge badge--outline">{pagination.total} total</span>
          </div>

          {loadingOrders ? (
            <div className="orders-loading">
              {[...Array(4)].map((_, i) => (
                <div key={i} className="skeleton-card" />
              ))}
            </div>
          ) : orders.length === 0 ? (
            <div className="orders-empty">
              <svg width="64" height="64" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                <path d="M6 2L3 6v14a2 2 0 002 2h14a2 2 0 002-2V6l-3-4z" /><line x1="3" y1="6" x2="21" y2="6" /><path d="M16 10a4 4 0 01-8 0" />
              </svg>
              <p>No orders yet.</p>
              <button className="btn btn--primary" onClick={() => setShowModal(true)}>
                Place your first order
              </button>
            </div>
          ) : (
            <div className="orders-list">
              {orders.map((order) => (
                <OrderCard key={order.id} order={order} />
              ))}
            </div>
          )}

          {/* ── Pagination ── */}
          {pagination.totalPages > 1 && (
            <div className="pagination">
              <button
                className="btn btn--ghost btn--sm"
                disabled={currentPage === 1}
                onClick={() => setCurrentPage((p) => p - 1)}
              >
                ← Previous
              </button>
              <span className="pagination__info">
                Page {currentPage} of {pagination.totalPages}
              </span>
              <button
                className="btn btn--ghost btn--sm"
                disabled={currentPage === pagination.totalPages}
                onClick={() => setCurrentPage((p) => p + 1)}
              >
                Next →
              </button>
            </div>
          )}
        </section>
      </main>

      {showModal && (
        <CreateOrderModal
          onClose={() => setShowModal(false)}
          onCreated={handleOrderCreated}
        />
      )}
    </div>
  );
}
