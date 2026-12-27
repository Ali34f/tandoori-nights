import { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { orderAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { useSocket } from '../context/SocketContext';
import ConfirmDialog from '../components/ConfirmDialog';
import './Orders.css';

const Orders = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const { isAuthenticated, loading: authLoading } = useAuth();
  const { success, error } = useToast();
  const { socket, isConnected } = useSocket();
  const navigate = useNavigate();

  const [confirmDialog, setConfirmDialog] = useState({
    isOpen: false,
    orderId: null,
    orderNumber: ''
  });

  const fetchOrders = useCallback(async (silentFail = false) => {
    if (authLoading || !isAuthenticated) {
      return;
    }

    try {
      setLoading(true);
      const response = await orderAPI.getUserOrders();
      setOrders(response.data.data || []);
    } catch (err) {
      if (!silentFail) {
        error(err.response?.data?.message || 'Failed to load orders');
      }
    } finally {
      setLoading(false);
    }
  }, [authLoading, isAuthenticated, error]);

  useEffect(() => {
    if (authLoading) return;

    if (!isAuthenticated) {
      navigate('/login');
      return;
    }

    fetchOrders();
  }, [authLoading, isAuthenticated, navigate, fetchOrders]);

  // Listen for real-time order updates via WebSocket
  useEffect(() => {
    if (!socket || !isConnected) return;

    const handleRefresh = () => {
      fetchOrders(true);
    };

    // Refresh order list when any order-related event occurs
    socket.on('order_status_update', handleRefresh);
    socket.on('order_list_refresh', handleRefresh);
    socket.on('new_order_notification', handleRefresh);

    return () => {
      socket.off('order_status_update', handleRefresh);
      socket.off('order_list_refresh', handleRefresh);
      socket.off('new_order_notification', handleRefresh);
    };
  }, [socket, isConnected, fetchOrders]);

  const handleCancelClick = (orderId, orderNumber) => {
    setConfirmDialog({
      isOpen: true,
      orderId: orderId,
      orderNumber: orderNumber
    });
  };

  const handleCancelConfirm = async () => {
    try {
      await orderAPI.cancel(confirmDialog.orderId);
      success('Order cancelled successfully');
      fetchOrders();
      handleCancelDialogClose();
    } catch (err) {
      error(err.response?.data?.message || 'Failed to cancel order');
    }
  };

  const handleCancelDialogClose = () => {
    setConfirmDialog({
      isOpen: false,
      orderId: null,
      orderNumber: ''
    });
  };

  const getStatusColor = (status) => {
    const colors = {
      pending: '#f59e0b',
      confirmed: '#3b82f6',
      preparing: '#8b5cf6',
      ready: '#10b981',
      out_for_delivery: '#06b6d4',
      delivered: '#059669',
      cancelled: '#ef4444',
    };
    return colors[status] || '#6b7280';
  };

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-GB', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const formatStatusText = (status) => {
    return status
      .replace(/_/g, ' ')
      .split(' ')
      .map(word => word.charAt(0).toUpperCase() + word.slice(1))
      .join(' ');
  };

  if (authLoading || loading) {
    return (
      <div className="page orders-page">
        <div className="container">
          <div className="loading-container">
            <div className="loading-spinner"></div>
            <p>Loading{authLoading ? ' authentication...' : ' orders...'}</p>
          </div>
        </div>
      </div>
    );
  }

  if (orders.length === 0) {
    return (
      <div className="page orders-page">
        <div className="container">
          <div className="empty-orders">
            <div className="empty-icon">
              <svg xmlns="http://www.w3.org/2000/svg" width="80" height="80" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="9" cy="21" r="1"/>
                <circle cx="20" cy="21" r="1"/>
                <path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6"/>
              </svg>
            </div>
            <h2>No Orders Yet</h2>
            <p>Start ordering your favorite dishes!</p>
            <button className="btn btn-primary" onClick={() => navigate('/menu')}>
              Browse Menu
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="page orders-page">
      <div className="container">
        <div className="orders-header">
          <h1>My Orders ({orders.length})</h1>
          <div className="connection-status">
            <span className={`status-indicator ${isConnected ? 'connected' : 'disconnected'}`}>
              ● {isConnected ? 'Live' : 'Offline'}
            </span>
          </div>
        </div>

        <div className="orders-list">
          {orders.map(order => (
            <div key={order._id} className="order-card">
              <div className="order-header">
                <div>
                  <h3>Order #{order.orderNumber || order._id.slice(-8).toUpperCase()}</h3>
                  <p className="order-date">{formatDate(order.createdAt)}</p>
                </div>
                <div className="order-status-container">
                  <span
                    className="order-status"
                    style={{ backgroundColor: getStatusColor(order.status) }}
                  >
                    {formatStatusText(order.status)}
                  </span>
                </div>
              </div>

              <div className="order-items">
                {order.items && order.items.map((item, index) => (
                  <div key={index} className="order-item">
                    <span className="item-name">
                      {item.menuItem?.name || item.name || 'Item'} × {item.quantity}
                    </span>
                    <span className="item-price">
                      £{((item.menuItem?.price || item.price || 0) * item.quantity).toFixed(2)}
                    </span>
                  </div>
                ))}
              </div>

              <div className="order-footer">
                <div className="order-info">
                  <p>
                    <strong>Type:</strong> {order.orderType.charAt(0).toUpperCase() + order.orderType.slice(1)}
                  </p>
                  <p>
                    <strong>Payment:</strong> {order.paymentMethod || 'Cash'}
                  </p>
                  {order.orderType === 'delivery' && order.deliveryAddress && (
                    <p>
                      <strong>Address:</strong> {order.deliveryAddress.street}, {order.deliveryAddress.city}, {order.deliveryAddress.postcode}
                    </p>
                  )}
                </div>
                <div className="order-total">
                  <span>Total: £{(order.totalAmount || 0).toFixed(2)}</span>
                </div>
              </div>

              {(order.status === 'pending' || order.status === 'confirmed') && (
                <button
                  className="btn btn-cancel"
                  onClick={() => handleCancelClick(order._id, order.orderNumber || order._id.slice(-8))}
                >
                  Cancel Order
                </button>
              )}
            </div>
          ))}
        </div>

        <ConfirmDialog
          isOpen={confirmDialog.isOpen}
          onClose={handleCancelDialogClose}
          onConfirm={handleCancelConfirm}
          title="Cancel Order"
          message={`Are you sure you want to cancel Order #${confirmDialog.orderNumber}? This action cannot be undone.`}
          confirmText="Cancel Order"
          cancelText="Keep Order"
          type="warning"
        />
      </div>
    </div>
  );
};

export default Orders;