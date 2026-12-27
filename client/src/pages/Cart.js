import { useNavigate } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { orderAPI } from '../services/api';
import { useState } from 'react';
import './cart.css';

const Cart = () => {
  const { cartItems, removeFromCart, updateQuantity, clearCart, getCartTotal } = useCart();
  const { isAuthenticated, user } = useAuth();
  const { success, error, warning } = useToast();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [orderType, setOrderType] = useState('delivery');
  
  const [address, setAddress] = useState({
    street: '',
    city: '',
    postcode: '',
    instructions: '',
  });

  const [takeawayInfo, setTakeawayInfo] = useState({
    name: user?.name || '',
    phone: '',
  });

  const handleQuantityChange = (itemId, newQuantity) => {
    if (newQuantity < 1) {
      removeFromCart(itemId);
      success('Item removed from cart');
    } else {
      updateQuantity(itemId, newQuantity);
    }
  };

  const handleRemoveItem = (itemId, itemName) => {
    removeFromCart(itemId);
    success(`${itemName} removed from cart`);
  };

  const validateOrder = () => {
    if (!isAuthenticated) {
      error('Please login to place an order');
      setTimeout(() => navigate('/login'), 1500);
      return false;
    }

    if (cartItems.length === 0) {
      warning('Your cart is empty');
      return false;
    }

    if (orderType === 'delivery') {
      if (!address.street || !address.city || !address.postcode) {
        warning('Please provide complete delivery address');
        return false;
      }
    }

    if (orderType === 'takeaway') {
      if (!takeawayInfo.name || !takeawayInfo.phone) {
        warning('Please provide your name and phone number');
        return false;
      }
    }

    return true;
  };

  const handlePlaceOrder = async () => {
    if (!validateOrder()) return;

    setLoading(true);

    try {
      const orderData = {
        items: cartItems.map(item => ({
          menuItem: item._id,
          name: item.name,
          price: item.price,
          quantity: item.quantity,
        })),
        totalAmount: getCartTotal(),
        orderType,
        deliveryAddress: orderType === 'delivery' ? address : undefined,
        takeawayInfo: orderType === 'takeaway' ? takeawayInfo : undefined,
        paymentMethod: 'cash',
      };

      const response = await orderAPI.create(orderData);

      if (response.data.success) {
        // Server automatically sends WebSocket notification to staff
        clearCart();
        success('Order placed successfully');
        setTimeout(() => navigate('/orders'), 1500);
      }
    } catch (err) {
      const errorMessage = err.response?.data?.message || 'Failed to place order';
      error(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  if (!isAuthenticated) {
    return (
      <div className="page cart-page">
        <div className="container">
          <div className="empty-cart">
            <div className="empty-cart-icon">
              <svg xmlns="http://www.w3.org/2000/svg" width="80" height="80" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                <path d="M9 2a1 1 0 0 0-1 1v1H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V6a2 2 0 0 0-2-2h-4V3a1 1 0 0 0-1-1H9z"/>
                <circle cx="12" cy="13" r="2"/>
              </svg>
            </div>
            <h2>Please Login</h2>
            <p>You need to be logged in to view your cart</p>
            <button className="btn btn-primary" onClick={() => navigate('/login')}>
              Login to Continue
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (cartItems.length === 0) {
    return (
      <div className="page cart-page">
        <div className="container">
          <div className="empty-cart">
            <div className="empty-cart-icon">
              <svg xmlns="http://www.w3.org/2000/svg" width="80" height="80" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="9" cy="21" r="1"/>
                <circle cx="20" cy="21" r="1"/>
                <path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6"/>
              </svg>
            </div>
            <h2>Your Cart is Empty</h2>
            <p>Add some delicious items from our menu</p>
            <button className="btn btn-primary" onClick={() => navigate('/menu')}>
              Browse Menu
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="page cart-page">
      <div className="container">
        <h1>Your Cart</h1>

        <div className="cart-layout">
          <div className="cart-items">
            {cartItems.map(item => (
              <div key={item._id} className="cart-item">
                <img src={item.imageUrl} alt={item.name} />
                <div className="cart-item-details">
                  <h3>{item.name}</h3>
                  <p className="cart-item-price">£{item.price.toFixed(2)} each</p>
                  <span className="cart-item-category">{item.category}</span>
                </div>
                <div className="cart-item-controls">
                  <div className="quantity-controls">
                    <button 
                      onClick={() => handleQuantityChange(item._id, item.quantity - 1)}
                      aria-label="Decrease quantity"
                    >
                      −
                    </button>
                    <span>{item.quantity}</span>
                    <button 
                      onClick={() => handleQuantityChange(item._id, item.quantity + 1)}
                      aria-label="Increase quantity"
                    >
                      +
                    </button>
                  </div>
                  <p className="cart-item-subtotal">
                    £{(item.price * item.quantity).toFixed(2)}
                  </p>
                  <button
                    className="btn-remove"
                    onClick={() => handleRemoveItem(item._id, item.name)}
                  >
                    Remove
                  </button>
                </div>
              </div>
            ))}
          </div>

          <div className="cart-summary">
            <h2>Order Summary</h2>

            <div className="order-type">
              <label>
                <input
                  type="radio"
                  value="delivery"
                  checked={orderType === 'delivery'}
                  onChange={(e) => setOrderType(e.target.value)}
                />
                Delivery
              </label>
              <label>
                <input
                  type="radio"
                  value="takeaway"
                  checked={orderType === 'takeaway'}
                  onChange={(e) => setOrderType(e.target.value)}
                />
                Takeaway
              </label>
            </div>

            {orderType === 'delivery' && (
              <div className="delivery-address">
                <h3>Delivery Address</h3>
                <input
                  type="text"
                  placeholder="Street Address *"
                  value={address.street}
                  onChange={(e) => setAddress({ ...address, street: e.target.value })}
                  required
                />
                <input
                  type="text"
                  placeholder="City *"
                  value={address.city}
                  onChange={(e) => setAddress({ ...address, city: e.target.value })}
                  required
                />
                <input
                  type="text"
                  placeholder="Postcode *"
                  value={address.postcode}
                  onChange={(e) => setAddress({ ...address, postcode: e.target.value })}
                  required
                />
                <textarea
                  placeholder="Delivery Instructions (Optional)"
                  value={address.instructions}
                  onChange={(e) => setAddress({ ...address, instructions: e.target.value })}
                />
              </div>
            )}

            {orderType === 'takeaway' && (
              <div className="takeaway-info">
                <h3>Pickup Information</h3>
                <input
                  type="text"
                  placeholder="Your Name *"
                  value={takeawayInfo.name}
                  onChange={(e) => setTakeawayInfo({ ...takeawayInfo, name: e.target.value })}
                  required
                />
                <input
                  type="tel"
                  placeholder="Phone Number *"
                  value={takeawayInfo.phone}
                  onChange={(e) => setTakeawayInfo({ ...takeawayInfo, phone: e.target.value })}
                  required
                />
              </div>
            )}

            <div className="summary-row">
              <span>Subtotal</span>
              <span>£{getCartTotal().toFixed(2)}</span>
            </div>

            <div className="summary-row total">
              <span>Total</span>
              <span>£{getCartTotal().toFixed(2)}</span>
            </div>

            <button
              className="btn btn-primary btn-block"
              onClick={handlePlaceOrder}
              disabled={loading}
            >
              {loading ? 'Placing Order...' : 'Place Order'}
            </button>

            <button
              className="btn btn-secondary btn-block"
              onClick={() => navigate('/menu')}
            >
              Continue Shopping
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Cart;