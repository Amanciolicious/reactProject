import React, { useReducer } from 'react';
import { useCart } from '../contexts/CartContext';
import { doc, updateDoc, addDoc, collection, serverTimestamp, getDocs, query, where } from 'firebase/firestore';
import { db } from '../../firebase-config';
import imageStorage from '../utils/imageStorage';
import './Cart.css';

// Checkout reducer actions
const CHECKOUT_ACTIONS = {
  START_CHECKOUT: 'START_CHECKOUT',
  CANCEL_CHECKOUT: 'CANCEL_CHECKOUT',
  SHOW_ORDER_SUMMARY: 'SHOW_ORDER_SUMMARY',
  BACK_TO_FORM: 'BACK_TO_FORM',
  START_PLACING_ORDER: 'START_PLACING_ORDER',
  FINISH_PLACING_ORDER: 'FINISH_PLACING_ORDER',
  SHOW_NOTIFICATION: 'SHOW_NOTIFICATION',
  HIDE_NOTIFICATION: 'HIDE_NOTIFICATION',
  UPDATE_FORM_FIELD: 'UPDATE_FORM_FIELD',
  RESET_CHECKOUT: 'RESET_CHECKOUT'
};

// Checkout reducer function
const checkoutReducer = (state, action) => {
  switch (action.type) {
    case CHECKOUT_ACTIONS.START_CHECKOUT:
      return {
        ...state,
        isCheckingOut: true,
        showOrderSummary: false,
        isPlacingOrder: false,
        showNotification: false
      };

    case CHECKOUT_ACTIONS.CANCEL_CHECKOUT:
      return {
        ...state,
        isCheckingOut: false,
        showOrderSummary: false,
        isPlacingOrder: false,
        showNotification: false
      };

    case CHECKOUT_ACTIONS.SHOW_ORDER_SUMMARY:
      return {
        ...state,
        isCheckingOut: false,
        showOrderSummary: true,
        isPlacingOrder: false,
        showNotification: false
      };

    case CHECKOUT_ACTIONS.BACK_TO_FORM:
      return {
        ...state,
        isCheckingOut: true,
        showOrderSummary: false,
        isPlacingOrder: false,
        showNotification: false
      };

    case CHECKOUT_ACTIONS.START_PLACING_ORDER:
      return {
        ...state,
        isPlacingOrder: true
      };

    case CHECKOUT_ACTIONS.FINISH_PLACING_ORDER:
      return {
        ...state,
        isPlacingOrder: false
      };

    case CHECKOUT_ACTIONS.SHOW_NOTIFICATION:
      return {
        ...state,
        showNotification: true
      };

    case CHECKOUT_ACTIONS.HIDE_NOTIFICATION:
      return {
        ...state,
        showNotification: false
      };

    case CHECKOUT_ACTIONS.UPDATE_FORM_FIELD:
      return {
        ...state,
        checkoutForm: {
          ...state.checkoutForm,
          [action.payload.field]: action.payload.value
        }
      };

    case CHECKOUT_ACTIONS.RESET_CHECKOUT:
      return {
        isCheckingOut: false,
        showOrderSummary: false,
        isPlacingOrder: false,
        showNotification: false,
        checkoutForm: {
          customerName: '',
          email: '',
          address: '',
          phone: ''
        }
      };

    default:
      return state;
  }
};

// Initial checkout state
const initialCheckoutState = {
  isCheckingOut: false,
  showOrderSummary: false,
  isPlacingOrder: false,
  showNotification: false,
  checkoutForm: {
    customerName: '',
    email: '',
    address: '',
    phone: ''
  }
};

export default function Cart({ isOpen, onClose }) {
  const { items, totalPrice, removeFromCart, updateQuantity, clearCart } = useCart();
  const [checkoutState, dispatch] = useReducer(checkoutReducer, initialCheckoutState);

  const handleQuantityChange = (productId, newQuantity) => {
    updateQuantity(productId, parseInt(newQuantity));
  };

  const handleCheckout = (e) => {
    e.preventDefault();
    dispatch({ type: CHECKOUT_ACTIONS.SHOW_ORDER_SUMMARY });
  };

  const handlePlaceOrder = async () => {
    dispatch({ type: CHECKOUT_ACTIONS.START_PLACING_ORDER });

    try {
      // Create checkout record
      const checkoutData = {
        customerName: checkoutState.checkoutForm.customerName,
        email: checkoutState.checkoutForm.email,
        address: checkoutState.checkoutForm.address,
        phone: checkoutState.checkoutForm.phone,
        items: items,
        totalPrice: totalPrice,
        timestamp: serverTimestamp(),
        status: 'pending'
      };

      await addDoc(collection(db, 'checkouts'), checkoutData);

      // Update product quantities in Firestore
      for (const item of items) {
        const productRef = doc(db, 'products', item.id);
        // Calculate new quantity based on current stock and cart quantity
        const currentStock = item.stockQuantity || 0;
        const newQuantity = Math.max(0, currentStock - item.quantity);
        await updateDoc(productRef, { quantity: newQuantity });
      }

      // Show success notification
      dispatch({ type: CHECKOUT_ACTIONS.SHOW_NOTIFICATION });
      
      // Auto-close notification and modal after 3 seconds
      setTimeout(() => {
        dispatch({ type: CHECKOUT_ACTIONS.HIDE_NOTIFICATION });
        dispatch({ type: CHECKOUT_ACTIONS.RESET_CHECKOUT });
        clearCart();
        onClose();
      }, 3000);

    } catch (error) {
      console.error('Checkout error:', error);
      alert('Checkout failed. Please try again.');
    } finally {
      dispatch({ type: CHECKOUT_ACTIONS.FINISH_PLACING_ORDER });
    }
  };

  const handleBackToForm = () => {
    dispatch({ type: CHECKOUT_ACTIONS.BACK_TO_FORM });
  };

  const handleInputChange = (e) => {
    dispatch({
      type: CHECKOUT_ACTIONS.UPDATE_FORM_FIELD,
      payload: {
        field: e.target.name,
        value: e.target.value
      }
    });
  };

  if (!isOpen) return null;

  return (
    <div className="cart-overlay" onClick={onClose}>
      <div className="cart-modal" onClick={(e) => e.stopPropagation()}>
        <div className="cart-header">
          <h2>Shopping Cart</h2>
          <button className="cart-close-btn" onClick={onClose}>×</button>
        </div>

        {items.length === 0 ? (
          <div className="cart-empty">
            <p>Your cart is empty</p>
          </div>
        ) : (
          <>
            <div className="cart-items">
                             {items.map((item) => (
                 <div key={item.id} className="cart-item">
                   <img 
                     src={imageStorage.hasImage(item.image) ? imageStorage.getImage(item.image) : item.image} 
                     alt={item.title} 
                     className="cart-item-image" 
                   />
                  <div className="cart-item-details">
                    <h3>{item.title}</h3>
                    <p>{item.desc}</p>
                    <p className="cart-item-price">{item.price}</p>
                  </div>
                  <div className="cart-item-controls">
                    <input
                      type="number"
                      min="1"
                      value={item.quantity}
                      onChange={(e) => handleQuantityChange(item.id, e.target.value)}
                      className="cart-quantity-input"
                    />
                    <button
                      onClick={() => removeFromCart(item.id)}
                      className="cart-remove-btn"
                    >
                      Remove
                    </button>
                  </div>
                </div>
              ))}
            </div>

            <div className="cart-summary">
              <div className="cart-total">
                <strong>Total: ₱{totalPrice.toFixed(2)}</strong>
              </div>

              <button
                className="cart-checkout-btn"
                onClick={() => dispatch({ type: CHECKOUT_ACTIONS.START_CHECKOUT })}
                disabled={checkoutState.isCheckingOut}
              >
                {checkoutState.isCheckingOut ? 'Processing...' : 'Checkout'}
              </button>
            </div>

            {checkoutState.isCheckingOut && (
              <div className="checkout-form-overlay">
                <div className="checkout-form">
                  <h3>Checkout Information</h3>
                  <form onSubmit={handleCheckout}>
                    <div className="form-group">
                      <label>Name:</label>
                      <input
                        type="text"
                        name="customerName"
                        value={checkoutState.checkoutForm.customerName}
                        onChange={handleInputChange}
                        required
                        className="form-control"
                      />
                    </div>
                    <div className="form-group">
                      <label>Email:</label>
                      <input
                        type="email"
                        name="email"
                        value={checkoutState.checkoutForm.email}
                        onChange={handleInputChange}
                        required
                        className="form-control"
                      />
                    </div>
                    <div className="form-group">
                      <label>Address:</label>
                      <textarea
                        name="address"
                        value={checkoutState.checkoutForm.address}
                        onChange={handleInputChange}
                        required
                        className="form-control"
                        rows="3"
                      />
                    </div>
                    <div className="form-group">
                      <label>Phone:</label>
                      <input
                        type="tel"
                        name="phone"
                        value={checkoutState.checkoutForm.phone}
                        onChange={handleInputChange}
                        required
                        className="form-control"
                      />
                    </div>
                    <div className="checkout-actions">
                      <button
                        type="button"
                        onClick={() => dispatch({ type: CHECKOUT_ACTIONS.CANCEL_CHECKOUT })}
                        className="btn btn-secondary"
                      >
                        Cancel
                      </button>
                      <button
                        type="submit"
                        className="btn btn-primary"
                      >
                        Continue to Summary
                      </button>
                    </div>
                  </form>
                </div>
              </div>
            )}

            {checkoutState.showOrderSummary && (
              <div className="checkout-form-overlay">
                <div className="order-summary">
                  <h3>Order Summary</h3>
                  
                  <div className="summary-customer-info">
                    <h4>Delivery Information</h4>
                    <div className="customer-details">
                      <p><strong>Name:</strong> {checkoutState.checkoutForm.customerName}</p>
                      <p><strong>Email:</strong> {checkoutState.checkoutForm.email}</p>
                      <p><strong>Phone:</strong> {checkoutState.checkoutForm.phone}</p>
                      <p><strong>Address:</strong> {checkoutState.checkoutForm.address}</p>
                    </div>
                  </div>

                  <div className="summary-items">
                    <h4>Items Ordered</h4>
                    {items.map((item) => (
                      <div key={item.id} className="summary-item">
                        <img 
                          src={imageStorage.hasImage(item.image) ? imageStorage.getImage(item.image) : item.image} 
                          alt={item.title} 
                          className="summary-item-image" 
                        />
                        <div className="summary-item-details">
                          <p className="summary-item-title">{item.title}</p>
                          <p className="summary-item-quantity">Qty: {item.quantity}</p>
                          <p className="summary-item-price">{item.price}</p>
                        </div>
                        <div className="summary-item-total">
                          ₱{(parseFloat(item.price.replace(/[^\d.]/g, '')) * item.quantity).toFixed(2)}
                        </div>
                      </div>
                    ))}
                  </div>

                  <div className="summary-total">
                    <h4>Total Amount: ₱{totalPrice.toFixed(2)}</h4>
                  </div>

                  <div className="checkout-actions">
                    <button
                      type="button"
                      onClick={handleBackToForm}
                      className="btn btn-secondary"
                      disabled={checkoutState.isPlacingOrder}
                    >
                      Back to Edit
                    </button>
                    <button
                      type="button"
                      onClick={handlePlaceOrder}
                      className="btn btn-primary"
                      disabled={checkoutState.isPlacingOrder}
                    >
                      {checkoutState.isPlacingOrder ? 'Placing Order...' : 'Place Order'}
                    </button>
                  </div>
                </div>
              </div>
            )}

            {checkoutState.showNotification && (
              <div className="notification-overlay">
                <div className="notification-popup">
                  <div className="notification-icon">✓</div>
                  <h3>Order Placed Successfully!</h3>
                  <p>Your order has been placed and is being processed.</p>
                  <p>This window will close automatically...</p>
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
