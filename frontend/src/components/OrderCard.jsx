export default function OrderCard({ order }) {
  const date = new Date(order.created_at);
  const formatted = date.toLocaleDateString('en-US', {
    year: 'numeric', month: 'short', day: 'numeric',
  });
  const time = date.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });

  return (
    <div className="order-card">
      <div className="order-card__icon">
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M6 2L3 6v14a2 2 0 002 2h14a2 2 0 002-2V6l-3-4z" />
          <line x1="3" y1="6" x2="21" y2="6" />
          <path d="M16 10a4 4 0 01-8 0" />
        </svg>
      </div>
      <div className="order-card__body">
        <p className="order-card__product">{order.product_name}</p>
        <p className="order-card__meta">
          <span className="badge">Qty: {order.quantity}</span>
          <span className="order-card__date">{formatted} · {time}</span>
        </p>
      </div>
      <div className="order-card__id">
        <span title={order.id}>#{order.id.slice(0, 8)}</span>
      </div>
    </div>
  );
}
