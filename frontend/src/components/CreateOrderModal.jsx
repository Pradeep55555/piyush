import { useEffect, useRef, useState } from 'react';
import { createOrder } from '../api/orderApi';
import { useToast } from '../context/ToastContext';

export default function CreateOrderModal({ onClose, onCreated }) {
  const { addToast } = useToast();
  const [form, setForm] = useState({ product_name: '', quantity: 1 });
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const firstInputRef = useRef(null);

  useEffect(() => {
    firstInputRef.current?.focus();

    const handleEsc = (e) => { if (e.key === 'Escape') onClose(); };
    document.addEventListener('keydown', handleEsc);
    return () => document.removeEventListener('keydown', handleEsc);
  }, [onClose]);

  const validate = () => {
    const errs = {};
    if (!form.product_name.trim()) errs.product_name = 'Product name is required';
    if (!form.quantity || form.quantity < 1) errs.quantity = 'Quantity must be at least 1';
    return errs;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const errs = validate();
    if (Object.keys(errs).length) { setErrors(errs); return; }

    setLoading(true);
    try {
      const { data } = await createOrder(form.product_name.trim(), Number(form.quantity));
      addToast(`Order for "${data.data.order.product_name}" placed successfully!`, 'success');
      onCreated(data.data.order);
      onClose();
    } catch (err) {
      const msg = err.response?.data?.message || 'Failed to create order';
      addToast(msg, 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((p) => ({ ...p, [name]: value }));
    setErrors((p) => ({ ...p, [name]: undefined }));
  };

  return (
    <div className="modal-overlay" onClick={onClose} role="dialog" aria-modal="true" aria-label="Create Order">
      <div className="modal" onClick={(e) => e.stopPropagation()}>
        <div className="modal__header">
          <h2 className="modal__title">Place New Order</h2>
          <button className="modal__close" onClick={onClose} aria-label="Close modal">×</button>
        </div>

        <form className="modal__body" onSubmit={handleSubmit} noValidate>
          <div className="form-group">
            <label className="form-label" htmlFor="product_name">Product Name</label>
            <input
              ref={firstInputRef}
              id="product_name"
              name="product_name"
              type="text"
              className={`form-input ${errors.product_name ? 'form-input--error' : ''}`}
              placeholder="e.g. Wireless Keyboard"
              value={form.product_name}
              onChange={handleChange}
            />
            {errors.product_name && <p className="form-error">{errors.product_name}</p>}
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="quantity">Quantity</label>
            <input
              id="quantity"
              name="quantity"
              type="number"
              min="1"
              className={`form-input ${errors.quantity ? 'form-input--error' : ''}`}
              value={form.quantity}
              onChange={handleChange}
            />
            {errors.quantity && <p className="form-error">{errors.quantity}</p>}
          </div>

          <div className="modal__footer">
            <button type="button" className="btn btn--ghost" onClick={onClose} disabled={loading}>
              Cancel
            </button>
            <button type="submit" className="btn btn--primary" disabled={loading}>
              {loading ? <span className="btn-spinner" /> : 'Place Order'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
